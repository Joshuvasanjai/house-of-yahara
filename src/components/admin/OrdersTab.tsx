import { useCallback, useEffect, useState } from "react";
import { Search, X, Printer, Truck, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Order, OrderItem, OrderStatusEntry } from "../../types";
import { ORDER_STATUSES } from "../../types";
import { Loading, EmptyState, Pagination } from "./AdminUI";
import { StatusBadge } from "./DashboardTab";

const PER_PAGE = 10;

export function OrdersTab({ onToast }: { onToast: (msg: string, type?: "success" | "error") => void }) {
  const [orders, setOrders] = useState<(Order & { customer_name: string; customer_email: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  type OrderDetail = {
    order: Order & { customer_name: string; customer_email: string };
    items: OrderItem[];
    history: OrderStatusEntry[];
  };

  const load = useCallback(async () => {
    const [orderRes, profileRes] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, full_name"),
    ]);
    const profileMap = new Map((profileRes.data ?? []).map((p) => [p.id, p.full_name ?? "Unknown"]));
    const authRes = await supabase.auth.admin.listUsers();
    const emailMap = new Map((authRes.data?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    const enriched = ((orderRes.data ?? []) as Order[]).map((o) => ({
      ...o,
      customer_name: profileMap.get(o.user_id) ?? "Unknown",
      customer_email: emailMap.get(o.user_id) ?? "",
    }));
    setOrders(enriched);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || o.customer_name.toLowerCase().includes(q) || o.id.toLowerCase().includes(q);
    const matchesStatus = !statusFilter || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const openDetail = async (order: typeof orders[number]) => {
    const [itemsRes, histRes] = await Promise.all([
      supabase.from("order_items").select("*").eq("order_id", order.id),
      supabase.from("order_status_history").select("*").eq("order_id", order.id).order("created_at", { ascending: false }),
    ]);
    setDetail({
      order,
      items: (itemsRes.data ?? []) as OrderItem[],
      history: (histRes.data ?? []) as OrderStatusEntry[],
    });
  };

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(orderId);
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (!error) {
      await supabase.from("order_status_history").insert({ order_id: orderId, status, note: `Status changed to ${status}` });
      onToast("Order status updated.");
      load();
      if (detail?.order.id === orderId) {
        setDetail({ ...detail, order: { ...detail.order, status } });
      }
    } else {
      onToast(error.message, "error");
    }
    setUpdating(null);
  };

  const printInvoice = (order: typeof orders[number], items: OrderItem[]) => {
    const w = window.open("", "_blank");
    if (!w) return;
    const rows = items.map((i) => `<tr><td>${i.title}</td><td style="text-align:center">${i.quantity}</td><td style="text-align:right">₹${Number(i.price).toFixed(2)}</td><td style="text-align:right">₹${(Number(i.price) * i.quantity).toFixed(2)}</td></tr>`).join("");
    w.document.write(`<html><head><title>Invoice ${order.id.slice(0, 8)}</title><style>body{font-family:Georgia,serif;max-width:600px;margin:40px auto;padding:20px;color:#1a1410}h1{font-size:28px;margin-bottom:0}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:8px 12px;border-bottom:1px solid #eee}th{text-align:left;font-size:12px;text-transform:uppercase;color:#999}.total{text-align:right;font-size:18px;font-weight:bold;margin-top:16px}</style></head><body><h1>House of Yahara</h1><p>Invoice #${order.id.slice(0, 8)}<br>Date: ${new Date(order.created_at).toLocaleDateString()}<br>Customer: ${order.customer_name}<br>Status: ${order.status}</p><table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th>Price</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody></table><p class="total">Total: ₹${Number(order.total).toFixed(2)}</p></body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by customer or order ID…" className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field sm:w-44">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {loading ? <Loading /> : pageItems.length === 0 ? (
        <EmptyState message="No orders found" sub="Orders will appear here once customers start purchasing." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]">
                  <th className="pb-3 font-medium">Order ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Total</th>
                  <th className="pb-3 font-medium">Payment</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((o) => (
                  <tr key={o.id} className="cursor-pointer border-b border-ink-50 hover:bg-[var(--color-background)] text-[var(--color-text)] dark:hover:bg-gray-800 dark:bg-gray-950" onClick={() => openDetail(o)}>
                    <td className="py-3 font-mono text-xs text-[var(--color-secondaryText)]">{o.id.slice(0, 8)}…</td>
                    <td className="py-3 font-medium text-ink-800">{o.customer_name}</td>
                    <td className="py-3 text-[var(--color-secondaryText)]">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="py-3 font-semibold">₹{Number(o.total).toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${o.payment_status === "paid" ? "bg-sage-100 text-sage-700" : "bg-clay-100 text-clay-700"}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="py-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-right">
                      <button onClick={(e) => { e.stopPropagation(); openDetail(o); }} className="btn-ghost py-1 text-xs">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}

      {/* Order detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 px-6 backdrop-blur-sm animate-fade-in" onClick={() => setDetail(null)}>
          <div className="card max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[var(--color-heading)] dark:text-white dark:text-white">Order {detail.order.id.slice(0, 8)}</h3>
                <p className="text-sm text-[var(--color-secondaryText)]">{detail.order.customer_name} · {detail.order.customer_email}</p>
              </div>
              <button onClick={() => setDetail(null)}><X className="h-5 w-5 text-ink-400" /></button>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Date</p>
                <p className="text-sm text-ink-800">{new Date(detail.order.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Total</p>
                <p className="text-sm font-semibold text-[var(--color-heading)] dark:text-white">₹{Number(detail.order.total).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Payment</p>
                <p className="text-sm capitalize text-ink-800">{detail.order.payment_status}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Discount</p>
                <p className="text-sm text-ink-800">{detail.order.discount_code ? `${detail.order.discount_code} (-₹${Number(detail.order.discount_amount).toFixed(2)})` : "—"}</p>
              </div>
            </div>

            {detail.order.shipping_address && (
              <div className="mb-6 rounded-xl bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 p-4">
                <p className="mb-1 text-xs uppercase tracking-wider text-ink-400">Shipping Address</p>
                <p className="text-sm text-ink-700 dark:text-gray-300">
                  {Object.values(detail.order.shipping_address).filter(Boolean).join(", ")}
                </p>
              </div>
            )}

            <div className="mb-6">
              <p className="mb-2 text-xs uppercase tracking-wider text-ink-400">Items</p>
              <div className="space-y-2">
                {detail.items.map((i) => (
                  <div key={i.id} className="flex items-center justify-between rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-2.5">
                    <span className="text-sm font-medium text-ink-800">{i.title}</span>
                    <span className="text-sm text-ink-600 dark:text-gray-400">{i.quantity} × ₹{Number(i.price).toFixed(2)} = <strong className="text-[var(--color-heading)] dark:text-white">₹{(Number(i.price) * i.quantity).toFixed(2)}</strong></span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <p className="mb-2 text-xs uppercase tracking-wider text-ink-400">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(detail.order.id, s)}
                    disabled={updating === detail.order.id}
                    className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition-all ${detail.order.status === s ? "bg-ink-900 text-ink-50" : "bg-ink-100 dark:bg-gray-800 text-ink-600 dark:text-gray-400 hover:bg-ink-200"
                      }`}
                  >
                    {s}
                  </button>
                ))}
                {updating === detail.order.id && <Loader2 className="h-4 w-4 animate-spin self-center text-ink-400" />}
              </div>
            </div>

            {detail.history.length > 0 && (
              <div className="mb-6">
                <p className="mb-2 text-xs uppercase tracking-wider text-ink-400">Status History</p>
                <div className="space-y-1.5">
                  {detail.history.map((h) => (
                    <div key={h.id} className="flex items-center gap-2 text-sm text-[var(--color-secondaryText)]">
                      <Truck className="h-3.5 w-3.5" />
                      <span className="capitalize">{h.status}</span>
                      <span className="text-ink-300">·</span>
                      <span>{new Date(h.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button onClick={() => printInvoice(detail.order, detail.items)} className="btn-secondary"><Printer className="h-4 w-4" /> Print invoice</button>
              <button onClick={() => setDetail(null)} className="btn-primary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
