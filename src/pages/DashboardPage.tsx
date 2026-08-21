import { useEffect, useState } from "react";
import { Package, User, ShoppingBag, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { Order, OrderItem, OrderStatusEntry } from "../types";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

export default function DashboardPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<(Order & { items?: OrderItem[]; history?: OrderStatusEntry[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      const { data: ords } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!ords) { setLoading(false); return; }
      const ids = ords.map((o) => o.id);
      const { data: items } = await supabase.from("order_items").select("*").in("order_id", ids);
      const { data: history } = await supabase.from("order_status_history").select("*").in("order_id", ids).order("created_at", { ascending: true });
      const merged = (ords as Order[]).map((o) => ({
        ...o,
        items: (items as OrderItem[])?.filter((i) => i.order_id === o.id) ?? [],
        history: (history as OrderStatusEntry[])?.filter((h) => h.order_id === o.id) ?? [],
      }));
      setOrders(merged);
      setLoading(false);
    })();
  }, [user]);

  if (!user)
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="text-[var(--color-secondaryText)]">Sign in to view your dashboard.</p>
        <button onClick={() => onNavigate("/auth/signin")} className="btn-primary mt-4">Sign in</button>
      </div>
    );

  const totalSpent = orders.reduce((s, o) => s + Number(o.total), 0);
  const totalItems = orders.reduce((s, o) => s + (o.items?.reduce((a, i) => a + i.quantity, 0) ?? 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-semibold">Welcome, {profile?.full_name || user.email}</h1>
        <p className="mt-1 text-[var(--color-secondaryText)]">Your account overview and order history.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={<ShoppingBag className="h-5 w-5" />} label="Total orders" value={orders.length.toString()} />
        <StatCard icon={<Package className="h-5 w-5" />} label="Items purchased" value={totalItems.toString()} />
        <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Total spent" value={`₹${totalSpent.toFixed(2)}`} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button onClick={() => onNavigate("/")} className="btn-secondary">Continue shopping</button>
        <button onClick={() => onNavigate("/profile")} className="btn-secondary"><User className="h-4 w-4" /> Edit profile</button>
        <button onClick={() => onNavigate("/wishlist")} className="btn-secondary">View wishlist</button>
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-serif text-2xl font-semibold">Order history</h2>
        {loading ? (
          <p className="text-[var(--color-secondaryText)]">Loading…</p>
        ) : orders.length === 0 ? (
          <div className="card p-8 text-center">
            <Package className="mx-auto h-10 w-10 text-ink-300" />
            <p className="mt-3 text-[var(--color-secondaryText)]">No orders yet. When you place an order, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => {
              const currentStep = STATUS_STEPS.indexOf(o.status);
              const isOpen = expanded === o.id;
              return (
                <div key={o.id} className="card overflow-hidden">
                  <button
                    onClick={() => setExpanded(isOpen ? null : o.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 p-5 text-left"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--color-heading)]">Order #{o.id.slice(0, 8)}</p>
                      <p className="text-xs text-[var(--color-secondaryText)]">{new Date(o.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={o.status} />
                      <span className="font-medium text-[var(--color-heading)]">₹{Number(o.total).toFixed(2)}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--color-border)] p-5">
                      {/* Tracking timeline */}
                      <div className="mb-6">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">Order tracking</p>
                        <div className="flex items-center">
                          {STATUS_STEPS.map((step, i) => {
                            const done = i <= currentStep;
                            const isLast = i === STATUS_STEPS.length - 1;
                            return (
                              <div key={step} className="flex flex-1 items-center">
                                <div className="flex flex-col items-center">
                                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${done ? "bg-emerald-600 text-white" : "bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-secondaryText)]"}`}>
                                    {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                                  </div>
                                  <span className={`mt-1 text-xs capitalize ${done ? "text-[var(--color-heading)] font-medium" : "text-[var(--color-secondaryText)]"}`}>{step}</span>
                                </div>
                                {!isLast && <div className={`mx-1 h-0.5 flex-1 ${i < currentStep ? "bg-emerald-600" : "bg-[var(--color-border)]"}`} />}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-1">
                        {o.items?.map((i) => (
                          <div key={i.id} className="flex justify-between text-sm text-[var(--color-text)]">
                            <span>{i.title} × {i.quantity}</span>
                            <span>₹{(Number(i.price) * i.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {o.discount_amount > 0 && (
                        <p className="mt-2 text-xs text-emerald-600">Discount ({o.discount_code}): -₹{Number(o.discount_amount).toFixed(2)}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
    processing: "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
    shipped: "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300",
    delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${styles[status] ?? "bg-[var(--color-card)] text-[var(--color-secondaryText)]"}`}>
      {status}
    </span>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent)]/15 text-[var(--color-secondary)]">{icon}</div>
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--color-secondaryText)]">{label}</p>
          <p className="font-serif text-2xl font-medium tracking-tight text-[var(--color-heading)]">{value}</p>
        </div>
      </div>
    </div>
  );
}
