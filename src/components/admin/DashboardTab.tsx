import { useEffect, useState } from "react";
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle, TrendingUp, ArrowUpRight } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Product, Order, Profile } from "../../types";

type Stats = {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  lowStock: Product[];
  recentOrders: (Order & { customer?: string })[];
  recentCustomers: Profile[];
  monthlySales: { month: string; revenue: number }[];
  monthlyOrders: { month: string; count: number }[];
};

export function DashboardTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [products, orders, profiles] = await Promise.all([
        supabase.from("products").select("*"),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      ]);

      const productList = (products.data ?? []) as Product[];
      const orderList = (orders.data ?? []) as Order[];
      const profileList = (profiles.data ?? []) as Profile[];

      const profileMap = new Map(profileList.map((p) => [p.id, p.full_name ?? "Unknown"]));
      const recentOrders = orderList.slice(0, 6).map((o) => ({
        ...o,
        customer: profileMap.get(o.user_id) ?? "Unknown",
      }));

      const monthlySales = aggregateMonthly(orderList, (o) => Number(o.total));
      const monthlyOrders = aggregateMonthly(orderList, () => 1);

      setStats({
        totalProducts: productList.length,
        totalCustomers: profileList.length,
        totalOrders: orderList.length,
        totalRevenue: orderList.reduce((sum, o) => sum + Number(o.total), 0),
        lowStock: productList.filter((p) => p.stock > 0 && p.stock <= 5),
        recentOrders,
        recentCustomers: profileList.slice(0, 6),
        monthlySales,
        monthlyOrders,
      });
      setLoading(false);
    })();
  }, []);

  if (loading || !stats) return <div className="py-8 text-ink-400">Loading dashboard…</div>;

  const cards = [
    { label: "Total Products", value: stats.totalProducts, icon: <Package className="h-5 w-5" />, color: "bg-clay-50 text-clay-600" },
    { label: "Total Customers", value: stats.totalCustomers, icon: <Users className="h-5 w-5" />, color: "bg-sage-50 text-sage-600" },
    { label: "Total Orders", value: stats.totalOrders, icon: <ShoppingCart className="h-5 w-5" />, color: "bg-ink-100 dark:bg-gray-800 text-ink-700 dark:text-gray-300" },
    { label: "Total Revenue", value: `₹${stats.totalRevenue.toFixed(2)}`, icon: <DollarSign className="h-5 w-5" />, color: "bg-sage-50 text-sage-700" },
  ];

  return (
    <div className="space-y-8">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-full ${c.color}`}>{c.icon}</div>
              <ArrowUpRight className="h-4 w-4 text-ink-300" />
            </div>
            <p className="mt-4 text-2xl font-semibold text-[var(--color-heading)] dark:text-white">{c.value}</p>
            <p className="text-sm text-[var(--color-secondaryText)]">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Monthly Sales</h3>
          <BarChart data={stats.monthlySales} valueKey="revenue" color="bg-clay-400" format={(v) => `₹${v.toFixed(0)}`} />
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Monthly Orders</h3>
          <BarChart data={stats.monthlyOrders} valueKey="count" color="bg-sage-400" format={(v) => String(Math.round(v))} />
        </div>
      </div>

      {/* Low stock + Recent orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-clay-500" />
            <h3 className="font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Low Stock</h3>
          </div>
          {stats.lowStock.length === 0 ? (
            <p className="text-sm text-ink-400">All products are well stocked.</p>
          ) : (
            <div className="space-y-2">
              {stats.lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-clay-50 px-4 py-2.5">
                  <span className="text-sm font-medium text-ink-800">{p.title}</span>
                  <span className="rounded-full bg-clay-200 px-2.5 py-0.5 text-xs font-medium text-clay-700">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-sage-500" />
            <h3 className="font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Recent Orders</h3>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-ink-400">No orders yet.</p>
          ) : (
            <div className="space-y-2">
              {stats.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-lg px-4 py-2.5 hover:bg-[var(--color-background)] text-[var(--color-text)] dark:hover:bg-gray-800 dark:bg-gray-950">
                  <div>
                    <p className="text-sm font-medium text-ink-800">{o.customer}</p>
                    <p className="text-xs text-ink-400">{new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--color-heading)] dark:text-white">₹{Number(o.total).toFixed(2)}</p>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent customers */}
      <div className="card p-6">
        <h3 className="mb-4 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Recent Customers</h3>
        {stats.recentCustomers.length === 0 ? (
          <p className="text-sm text-ink-400">No customers yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.recentCustomers.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-200 text-sm font-medium text-ink-700 dark:text-gray-300">
                  {(c.full_name ?? "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-800">{c.full_name ?? "Unknown"}</p>
                  <p className="text-xs text-ink-400">{new Date(c.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BarChart({
  data,
  valueKey,
  color,
  format,
}: {
  data: { month: string;[k: string]: string | number }[];
  valueKey: string;
  color: string;
  format: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => Number(d[valueKey])), 1);
  return (
    <div className="flex h-48 items-end justify-between gap-2">
      {data.map((d) => {
        const val = Number(d[valueKey]);
        const height = (val / max) * 100;
        return (
          <div key={d.month} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex w-full flex-1 items-end">
              <div
                className={`w-full rounded-t-md ${color} transition-all duration-500 group-hover:opacity-80`}
                style={{ height: `${Math.max(height, 2)}%` }}
              />
              <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink-900 px-2 py-0.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                {format(val)}
              </div>
            </div>
            <span className="text-xs text-ink-400">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-clay-100 text-clay-700",
    processing: "bg-ink-100 dark:bg-gray-800 text-ink-700 dark:text-gray-300",
    shipped: "bg-sage-100 text-sage-700",
    delivered: "bg-sage-600 text-white",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${colors[status] ?? "bg-ink-100 dark:bg-gray-800 text-ink-600 dark:text-gray-400"}`}>
      {status}
    </span>
  );
}

function aggregateMonthly<T extends { created_at: string }>(items: T[], valueFn: (item: T) => number) {
  const months: { month: string; revenue: number; count: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ month: d.toLocaleDateString("en", { month: "short" }), revenue: 0, count: 0 });
  }
  for (const item of items) {
    const d = new Date(item.created_at);
    const label = d.toLocaleDateString("en", { month: "short" });
    const m = months.find((x) => x.month === label);
    if (m) {
      m.revenue += valueFn(item);
      m.count += 1;
    }
  }
  return months;
}
