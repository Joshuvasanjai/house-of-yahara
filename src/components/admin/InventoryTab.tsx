import { useCallback, useEffect, useState } from "react";
import { Search, Save, AlertTriangle, Package, TrendingDown } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Product } from "../../types";
import { Loading, EmptyState } from "./AdminUI";

export function InventoryTab({ onToast }: { onToast: (msg: string, type?: "success" | "error") => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingStock, setEditingStock] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("products").select("*").order("stock", { ascending: true });
    setProducts((data ?? []) as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase().trim();
    return !q || p.title.toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q);
  });

  const lowStock = filtered.filter((p) => p.stock > 0 && p.stock <= 5);
  const outOfStock = filtered.filter((p) => p.stock === 0);
  const inStock = filtered.filter((p) => p.stock > 5);

  const saveStock = async (p: Product) => {
    const val = parseInt(editingStock[p.id] ?? "0", 10);
    if (isNaN(val)) return;
    setSaving(p.id);
    const { error } = await supabase.from("products").update({ stock: val }).eq("id", p.id);
    setSaving(null);
    if (error) { onToast(error.message, "error"); return; }
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock: val } : x)));
    setEditingStock((prev) => { const n = { ...prev }; delete n[p.id]; return n; });
    onToast("Stock updated.");
  };

  const renderRow = (p: Product) => (
    <tr key={p.id} className="border-b border-ink-50 hover:bg-[var(--color-background)] text-[var(--color-text)] dark:hover:bg-gray-800 dark:bg-gray-950">
      <td className="py-3">
        <div className="flex items-center gap-3">
          {p.featured_image ? (
            <img src={p.featured_image} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : p.image_url ? (
            <img src={p.image_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-100 dark:bg-gray-800 text-ink-300"><Package className="h-4 w-4" /></div>
          )}
          <div>
            <p className="font-medium text-ink-800">{p.title}</p>
            <p className="font-mono text-xs text-ink-400">{p.sku ?? "—"}</p>
          </div>
        </div>
      </td>
      <td className="py-3 text-[var(--color-secondaryText)]">{p.category ?? "—"}</td>
      <td className="py-3">
        {editingStock[p.id] !== undefined ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={editingStock[p.id]}
              onChange={(e) => setEditingStock({ ...editingStock, [p.id]: e.target.value })}
              className="w-20 rounded-lg border border-ink-200 dark:border-gray-600 px-2 py-1 text-sm focus:border-ink-500 focus:outline-none"
              autoFocus
            />
            <button onClick={() => saveStock(p)} disabled={saving === p.id} className="rounded-lg bg-ink-900 p-1.5 text-white disabled:opacity-50">
              <Save className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditingStock({ ...editingStock, [p.id]: String(p.stock) })}
            className={`font-medium ${p.stock === 0 ? "text-red-600" : p.stock <= 5 ? "text-clay-600" : "text-ink-700 dark:text-gray-300"}`}
          >
            {p.stock}
          </button>
        )}
      </td>
      <td className="py-3">
        {p.stock === 0 ? (
          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">Out of stock</span>
        ) : p.stock <= 5 ? (
          <span className="rounded-full bg-clay-50 px-2.5 py-0.5 text-xs font-medium text-clay-600">Low stock</span>
        ) : (
          <span className="rounded-full bg-sage-50 px-2.5 py-0.5 text-xs font-medium text-sage-700">In stock</span>
        )}
      </td>
    </tr>
  );

  return (
    <div>
      <div className="mb-6 relative max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" className="input-field pl-10" />
      </div>

      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-50 text-sage-600"><Package className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-semibold text-[var(--color-heading)] dark:text-white">{inStock.length}</p>
              <p className="text-sm text-[var(--color-secondaryText)]">In stock</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-50 text-clay-600"><TrendingDown className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-semibold text-[var(--color-heading)] dark:text-white">{lowStock.length}</p>
              <p className="text-sm text-[var(--color-secondaryText)]">Low stock</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-semibold text-[var(--color-heading)] dark:text-white">{outOfStock.length}</p>
              <p className="text-sm text-[var(--color-secondaryText)]">Out of stock</p>
            </div>
          </div>
        </div>
      </div>

      {loading ? <Loading /> : filtered.length === 0 ? (
        <EmptyState message="No products found" />
      ) : (
        <div className="space-y-8">
          {outOfStock.length > 0 && (
            <div>
              <h3 className="mb-3 font-serif text-lg font-semibold text-red-700">Out of Stock</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]"><th className="pb-3 font-medium">Product</th><th className="pb-3 font-medium">Category</th><th className="pb-3 font-medium">Stock</th><th className="pb-3 font-medium">Status</th></tr></thead>
                  <tbody>{outOfStock.map(renderRow)}</tbody>
                </table>
              </div>
            </div>
          )}
          {lowStock.length > 0 && (
            <div>
              <h3 className="mb-3 font-serif text-lg font-semibold text-clay-600">Low Stock</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]"><th className="pb-3 font-medium">Product</th><th className="pb-3 font-medium">Category</th><th className="pb-3 font-medium">Stock</th><th className="pb-3 font-medium">Status</th></tr></thead>
                  <tbody>{lowStock.map(renderRow)}</tbody>
                </table>
              </div>
            </div>
          )}
          {inStock.length > 0 && (
            <div>
              <h3 className="mb-3 font-serif text-lg font-semibold text-sage-700">In Stock</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]"><th className="pb-3 font-medium">Product</th><th className="pb-3 font-medium">Category</th><th className="pb-3 font-medium">Stock</th><th className="pb-3 font-medium">Status</th></tr></thead>
                  <tbody>{inStock.map(renderRow)}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
