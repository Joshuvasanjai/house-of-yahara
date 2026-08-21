import { useCallback, useEffect, useState } from "react";
import { Search, X, Mail, Phone, MapPin, ShoppingBag, UserX, UserCheck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Profile, Order } from "../../types";
import { Loading, EmptyState, Pagination } from "./AdminUI";
import { StatusBadge } from "./DashboardTab";

const PER_PAGE = 10;

export function CustomersTab({ onToast }: { onToast: (msg: string, type?: "success" | "error") => void }) {
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [emails, setEmails] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<{ profile: Profile; orders: Order[] } | null>(null);

  const load = useCallback(async () => {
    const [profRes, authRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.auth.admin.listUsers(),
    ]);
    setCustomers((profRes.data ?? []) as Profile[]);
    setEmails(new Map((authRes.data?.users ?? []).map((u) => [u.id, u.email ?? ""])));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    const email = emails.get(c.id) ?? "";
    return !q || (c.full_name ?? "").toLowerCase().includes(q) || email.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const openDetail = async (profile: Profile) => {
    const { data } = await supabase.from("orders").select("*").eq("user_id", profile.id).order("created_at", { ascending: false });
    setDetail({ profile, orders: (data ?? []) as Order[] });
  };

  const toggleDisabled = async (c: Profile) => {
    const newVal = !c.disabled;
    const { error } = await supabase.from("profiles").update({ disabled: newVal }).eq("id", c.id);
    if (error) { onToast(error.message, "error"); return; }
    setCustomers((prev) => prev.map((x) => (x.id === c.id ? { ...x, disabled: newVal } : x)));
    onToast(newVal ? "Customer account disabled." : "Customer account enabled.");
  };

  return (
    <div>
      <div className="mb-6 relative max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email…" className="input-field pl-10" />
      </div>

      {loading ? <Loading /> : pageItems.length === 0 ? (
        <EmptyState message="No customers found" sub="Customers will appear here after they sign up." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Joined</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((c) => (
                  <tr key={c.id} className="cursor-pointer border-b border-ink-50 hover:bg-[var(--color-background)] text-[var(--color-text)] dark:hover:bg-gray-800 dark:bg-gray-950" onClick={() => openDetail(c)}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-200 text-sm font-medium text-ink-700 dark:text-gray-300">
                          {(c.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-ink-800">{c.full_name ?? "Unknown"}</span>
                        {c.is_admin && <span className="rounded-full bg-clay-100 px-2 py-0.5 text-xs font-medium text-clay-700">Admin</span>}
                      </div>
                    </td>
                    <td className="py-3 text-[var(--color-secondaryText)]">{emails.get(c.id) ?? "—"}</td>
                    <td className="py-3 text-[var(--color-secondaryText)]">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="py-3">
                      {c.disabled ? (
                        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">Disabled</span>
                      ) : (
                        <span className="rounded-full bg-sage-50 px-2.5 py-0.5 text-xs font-medium text-sage-700">Active</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={(e) => { e.stopPropagation(); toggleDisabled(c); }} className={`btn-ghost py-1 text-xs ${c.disabled ? "text-sage-600" : "text-red-600"}`}>
                        {c.disabled ? "Enable" : "Disable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}

      {/* Customer detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 px-6 backdrop-blur-sm animate-fade-in" onClick={() => setDetail(null)}>
          <div className="card max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-200 text-xl font-medium text-ink-700 dark:text-gray-300">
                  {(detail.profile.full_name ?? "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[var(--color-heading)] dark:text-white dark:text-white">{detail.profile.full_name ?? "Unknown"}</h3>
                  <p className="text-sm text-[var(--color-secondaryText)]">Joined {new Date(detail.profile.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <button onClick={() => setDetail(null)}><X className="h-5 w-5 text-ink-400" /></button>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={emails.get(detail.profile.id) ?? "—"} />
              <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={detail.profile.phone ?? "—"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="City" value={detail.profile.city ?? "—"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Country" value={detail.profile.country ?? "—"} />
            </div>

            <div className="mb-6">
              <div className="mb-3 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[var(--color-secondaryText)]" />
                <h4 className="font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Order History</h4>
                <span className="rounded-full bg-ink-100 dark:bg-gray-800 px-2 py-0.5 text-xs font-medium text-ink-600 dark:text-gray-400">{detail.orders.length}</span>
              </div>
              {detail.orders.length === 0 ? (
                <p className="text-sm text-ink-400">No orders yet.</p>
              ) : (
                <div className="space-y-2">
                  {detail.orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-2.5">
                      <div>
                        <p className="font-mono text-xs text-[var(--color-secondaryText)]">{o.id.slice(0, 8)}…</p>
                        <p className="text-xs text-ink-400">{new Date(o.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={o.status} />
                        <span className="text-sm font-semibold text-[var(--color-heading)] dark:text-white">₹{Number(o.total).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => { toggleDisabled(detail.profile); setDetail({ ...detail, profile: { ...detail.profile, disabled: !detail.profile.disabled } }); }}
                className={detail.profile.disabled ? "btn-primary" : "btn-secondary"}
              >
                {detail.profile.disabled ? <><UserCheck className="h-4 w-4" /> Enable account</> : <><UserX className="h-4 w-4" /> Disable account</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-3">
      <div className="text-ink-400">{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-wider text-ink-400">{label}</p>
        <p className="text-sm text-ink-800">{value}</p>
      </div>
    </div>
  );
}
