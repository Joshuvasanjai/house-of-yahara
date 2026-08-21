import { useEffect, useState } from "react";
import { DollarSign, ShoppingCart, TrendingUp, Award, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Order, OrderItem, Profile } from "../../types";

type Analytics = {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  monthlySales: { month: string; revenue: number }[];
  monthlyOrders: { month: string; count: number }[];
  bestSellers: { title: string; quantity: number; revenue: number }[];
  topCustomers: { name: string; orders: number; spent: number }[];
};

export function AnalyticsTab() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [ordersRes, itemsRes, profilesRes] = await Promise.all([
        supabase.from("orders").select("*"),
        supabase.from("order_items").select("*"),
        supabase.from("profiles").select("*"),
      ]);
      const orders = (ordersRes.data ?? []) as Order[];
      const items = (itemsRes.data ?? []) as OrderItem[];
      const profiles = (profilesRes.data ?? []) as Profile[];

      const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const monthlySales = aggregateMonthly(orders, (o) => Number(o.total));
      const monthlyOrders = aggregateMonthly(orders, () => 1);

      // Best sellers
      const productMap = new Map<string, { title: string; quantity: number; revenue: number }>();
      for (const item of items) {
        const existing = productMap.get(item.title) ?? { title: item.title, quantity: 0, revenue: 0 };
        existing.quantity += item.quantity;
        existing.revenue += Number(item.price) * item.quantity;
        productMap.set(item.title, existing);
      }
      const bestSellers = Array.from(productMap.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

      // Top customers
      const custMap = new Map<string, { name: string; orders: number; spent: number }>();
      for (const o of orders) {
        const prof = profiles.find((p) => p.id === o.user_id);
        const name = prof?.full_name ?? "Unknown";
        const existing = custMap.get(o.user_id) ?? { name, orders: 0, spent: 0 };
        existing.orders += 1;
        existing.spent += Number(o.total);
        custMap.set(o.user_id, existing);
      }
      const topCustomers = Array.from(custMap.values()).sort((a, b) => b.spent - a.spent).slice(0, 5);

      setData({ totalRevenue, totalOrders, avgOrderValue, monthlySales, monthlyOrders, bestSellers, topCustomers });
      setLoading(false);
    })();
  }, []);

  if (loading || !data) return <div className="py-8 text-ink-400">Loading analytics…</div>;

  const cards = [
    { label: "Total Revenue", value: `₹${data.totalRevenue.toFixed(2)}`, icon: <DollarSign className="h-5 w-5" />, color: "bg-sage-50 text-sage-600" },
    { label: "Total Orders", value: String(data.totalOrders), icon: <ShoppingCart className="h-5 w-5" />, color: "bg-clay-50 text-clay-600" },
    { label: "Avg Order Value", value: `₹${data.avgOrderValue.toFixed(2)}`, icon: <TrendingUp className="h-5 w-5" />, color: "bg-ink-100 dark:bg-gray-800 text-ink-700 dark:text-gray-300" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-full ${c.color}`}>{c.icon}</div>
            <p className="mt-4 text-2xl font-semibold text-[var(--color-heading)] dark:text-white">{c.value}</p>
            <p className="text-sm text-[var(--color-secondaryText)]">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Monthly Sales</h3>
          <BarChart data={data.monthlySales} valueKey="revenue" color="bg-sage-400" format={(v) => `₹${v.toFixed(0)}`} />
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Monthly Orders</h3>
          <BarChart data={data.monthlyOrders} valueKey="count" color="bg-clay-400" format={(v) => String(Math.round(v))} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-clay-500" />
            <h3 className="font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Best-Selling Products</h3>
          </div>
          {data.bestSellers.length === 0 ? (
            <p className="text-sm text-ink-400">No sales data yet.</p>
          ) : (
            <div className="space-y-2">
              {data.bestSellers.map((p, i) => (
                <div key={p.title} className="flex items-center justify-between rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-200 text-xs font-medium text-ink-700 dark:text-gray-300">{i + 1}</span>
                    <span className="text-sm font-medium text-ink-800">{p.title}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--color-heading)] dark:text-white">{p.quantity} sold</p>
                    <p className="text-xs text-ink-400">₹{p.revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-sage-500" />
            <h3 className="font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">Top Customers</h3>
          </div>
          {data.topCustomers.length === 0 ? (
            <p className="text-sm text-ink-400">No customer data yet.</p>
          ) : (
            <div className="space-y-2">
              {data.topCustomers.map((c, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-[var(--color-background)] text-[var(--color-text)] dark:bg-gray-950 px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-200 text-xs font-medium text-ink-700 dark:text-gray-300">{i + 1}</span>
                    <span className="text-sm font-medium text-ink-800">{c.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--color-heading)] dark:text-white">₹{c.spent.toFixed(2)}</p>
                    <p className="text-xs text-ink-400">{c.orders} orders</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BarChart({ data, valueKey, color, format }: { data: { month: string;[k: string]: string | number }[]; valueKey: string; color: string; format: (v: number) => string }) {
  const max = Math.max(...data.map((d) => Number(d[valueKey])), 1);
  return (
    <div className="flex h-48 items-end justify-between gap-2">
      {data.map((d) => {
        const val = Number(d[valueKey]);
        const height = (val / max) * 100;
        return (
          <div key={d.month} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex w-full flex-1 items-end">
              <div className={`w-full rounded-t-md ${color} transition-all duration-500 group-hover:opacity-80`} style={{ height: `${Math.max(height, 2)}%` }} />
              <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink-900 px-2 py-0.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">{format(val)}</div>
            </div>
            <span className="text-xs text-ink-400">{d.month}</span>
          </div>
        );
      })}
    </div>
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
    if (m) { m.revenue += valueFn(item); m.count += 1; }
  }
  return months;
}
