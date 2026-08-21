import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, Save, X, Search, Star, EyeOff, Eye, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Product, Category } from "../../types";
import { Loading, EmptyState, ConfirmDialog, Pagination } from "./AdminUI";

const PER_PAGE = 8;

export function ProductsTab({
  onToast,
}: {
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "price" | "stock">("newest");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const [prodRes, catRes] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]);
    setProducts((prodRes.data ?? []) as Product[]);
    setCategories((catRes.data ?? []) as Category[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products
    .filter((p) => {
      const q = search.toLowerCase().trim();
      const matchesSearch = !q || p.title.toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q);
      const matchesCat = !categoryFilter || p.category === categoryFilter;
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest": return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest": return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "price": return Number(a.price) - Number(b.price);
        case "stock": return a.stock - b.stock;
      }
    });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const payload = {
      ...editing,
      featured_image: editing.featured_image ?? (editing.images?.[0] ?? null),
      image_url: editing.image_url ?? (editing.featured_image ?? editing.images?.[0] ?? null),
    };
    const { error } = editing.id
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) { onToast(error.message, "error"); return; }
    onToast(editing.id ? "Product updated successfully." : "Product created successfully.");
    setEditing(null);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    const { error } = await supabase.from("products").delete().eq("id", deleting.id);
    setDeleteLoading(false);
    setDeleting(null);
    if (error) { onToast(error.message, "error"); return; }
    onToast("Product deleted successfully.");
    load();
  };

  const toggleField = async (p: Product, field: "featured" | "hidden") => {
    const newVal = !p[field];
    await supabase.from("products").update({ [field]: newVal }).eq("id", p.id);
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, [field]: newVal } : x)));
    onToast(`${field === "featured" ? "Featured" : "Visibility"} updated.`);
  };

  const blank: Partial<Product> = {
    title: "", description: "", price: 0, stock: 0, category: "", sku: "",
    sizes: [], colors: [], discount_percentage: 0, featured: false, hidden: false, images: [],
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name or SKU…"
              className="input-field pl-10"
            />
          </div>
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="input-field sm:w-44">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="input-field sm:w-40">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price">Price</option>
            <option value="stock">Stock</option>
          </select>
        </div>
        <button onClick={() => setEditing(blank)} className="btn-primary"><Plus className="h-4 w-4" /> ADD PRODUCT</button>
      </div>

      {editing && (
        <ProductForm
          editing={editing}
          setEditing={setEditing}
          categories={categories}
          onSubmit={save}
          saving={saving}
        />
      )}

      {loading ? <Loading /> : pageItems.length === 0 ? (
        <EmptyState message="No products found" sub="Try adjusting your search or filters." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100 dark:border-gray-700 text-left text-[var(--color-secondaryText)]">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">SKU</th>
                  <th className="pb-3 font-medium">Price</th>
                  <th className="pb-3 font-medium">Stock</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Flags</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((p) => (
                  <tr key={p.id} className="border-b border-ink-50 hover:bg-[var(--color-background)] text-[var(--color-text)] dark:hover:bg-gray-800 dark:bg-gray-950">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    {p.featured_image ? (
                      <img src={p.featured_image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : p.image_url ? (
                      <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-100 dark:bg-gray-800 text-ink-300">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                    <span className="font-medium text-ink-800">{p.title}</span>
                  </div>
                </td>
                <td className="py-3 font-mono text-xs text-[var(--color-secondaryText)]">{p.sku ?? "—"}</td>
                <td className="py-3">₹{Number(p.price).toFixed(2)}</td>
                <td className="py-3">
                  <span className={p.stock === 0 ? "font-medium text-red-600" : p.stock <= 5 ? "font-medium text-clay-600" : "text-ink-700 dark:text-gray-300"}>
                    {p.stock}
                  </span>
                </td>
                <td className="py-3">
                  {p.stock === 0 ? (
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">Out of stock</span>
                  ) : p.hidden ? (
                    <span className="rounded-full bg-ink-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs font-medium text-[var(--color-secondaryText)]">Hidden</span>
                  ) : (
                    <span className="rounded-full bg-sage-50 px-2.5 py-0.5 text-xs font-medium text-sage-700">Active</span>
                  )}
                </td>
                <td className="py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleField(p, "featured")}
                      className={`rounded-full p-1.5 transition-colors ${p.featured ? "text-clay-500" : "text-ink-300 hover:text-[var(--color-secondaryText)]"}`}
                      title="Toggle featured"
                    >
                      <Star className={`h-4 w-4 ${p.featured ? "fill-clay-400" : ""}`} />
                    </button>
                    <button
                      onClick={() => toggleField(p, "hidden")}
                      className={`rounded-full p-1.5 transition-colors ${p.hidden ? "text-red-400" : "text-ink-300 hover:text-[var(--color-secondaryText)]"}`}
                      title="Toggle visibility"
                    >
                      {p.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </td>
                <td className="py-3">
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(p)} className="btn-ghost py-1" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => setDeleting(p)} className="btn-ghost py-1 text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
                ))}
            </tbody>
          </table>
        </div>
      <Pagination page={page} totalPages={totalPages} onPage={setPage} />
    </>
  )
}

<ConfirmDialog
  open={!!deleting}
  title="Delete product?"
  message={`Are you sure you want to delete "${deleting?.title}"? This action cannot be undone.`}
  loading={deleteLoading}
  onConfirm={confirmDelete}
  onCancel={() => setDeleting(null)}
/>
    </div >
  );
}

function ProductForm({
  editing, setEditing, categories, onSubmit, saving,
}: {
  editing: Partial<Product>;
  setEditing: (p: Partial<Product> | null) => void;
  categories: Category[];
  onSubmit: (e: FormEvent) => void;
  saving: boolean;
}) {
  const set = <K extends keyof Product>(k: K, v: Product[K] | string | number | boolean | string[]) =>
    setEditing({ ...editing, [k]: v });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadFiles = async (files: FileList) => {
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file);
      if (!error) {
        const { data: pub } = supabase.storage.from("product-images").getPublicUrl(path);
        urls.push(pub.publicUrl);
      }
    }
    setUploading(false);
    const all = [...(editing.images ?? []), ...urls];
    set("images", all);
    if (!editing.featured_image && all.length > 0) set("featured_image", all[0]);
    if (!editing.image_url && all.length > 0) set("image_url", all[0]);
  };

  const setFeatured = (url: string) => {
    set("featured_image", url);
    set("image_url", url);
  };

  const removeImage = (url: string) => {
    const remaining = (editing.images ?? []).filter((u) => u !== url);
    set("images", remaining);
    if (editing.featured_image === url) {
      set("featured_image", remaining[0] ?? null);
      set("image_url", remaining[0] ?? null);
    }
  };

  return (
    <form onSubmit={onSubmit} className="card mb-6 p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-serif text-xl font-semibold text-[var(--color-heading)] dark:text-white">{editing.id ? "Edit product" : "New product"}</h3>
        <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-ink-400" /></button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FormInput label="Title" value={editing.title ?? ""} onChange={(v) => set("title", v)} required />
        <FormInput label="SKU" value={editing.sku ?? ""} onChange={(v) => set("sku", v)} placeholder="YHR-001" />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-gray-300">Category</label>
          <select
            value={editing.category ?? ""}
            onChange={(e) => set("category", e.target.value)}
            className="input-field"
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <FormInput label="Price (₹)" type="number" value={String(editing.price ?? "")} onChange={(v) => set("price", parseFloat(v))} required />
        <FormInput label="Discount (%)" type="number" value={String(editing.discount_percentage ?? 0)} onChange={(v) => set("discount_percentage", parseFloat(v))} />
        <FormInput label="Stock" type="number" value={String(editing.stock ?? "")} onChange={(v) => set("stock", parseInt(v || "0", 10))} required />
        <FormInput label="Sizes (comma-separated)" value={(editing.sizes ?? []).join(", ")} onChange={(v) => set("sizes", v.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="S, M, L" />
        <FormInput label="Colors (comma-separated)" value={(editing.colors ?? []).join(", ")} onChange={(v) => set("colors", v.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="Sand, Clay" />
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-gray-300">Description</label>
        <textarea value={editing.description ?? ""} onChange={(e) => set("description", e.target.value)} className="input-field min-h-[80px]" />
      </div>

      {/* Image upload */}
      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-ink-700 dark:text-gray-300">Product Images</label>
        <div className="flex flex-wrap gap-3">
          {(editing.images ?? []).map((url) => (
            <div key={url} className="relative group">
              <img src={url} alt="" className="h-24 w-24 rounded-xl border border-ink-200 dark:border-gray-600 object-cover" />
              {editing.featured_image === url && (
                <span className="absolute left-1 top-1 rounded-full bg-clay-500 px-1.5 py-0.5 text-xs text-white">Featured</span>
              )}
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
              {editing.featured_image !== url && (
                <button
                  type="button"
                  onClick={() => setFeatured(url)}
                  className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-gray-900 dark:bg-gray-900/90 text-clay-500 opacity-0 transition-opacity group-hover:opacity-100"
                  title="Set as featured"
                >
                  <Star className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink-200 dark:border-gray-600 text-ink-400 transition-colors hover:border-ink-300 hover:text-[var(--color-secondaryText)] disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            <span className="text-xs">Upload</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && uploadFiles(e.target.files)} />
        </div>
        <p className="mt-1.5 text-xs text-ink-400">Upload multiple images. Click the star on an image to set it as the featured image.</p>
      </div>

      {/* Toggles */}
      <div className="mt-4 flex gap-6">
        <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-gray-300">
          <input type="checkbox" checked={!!editing.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4" />
          Featured product
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-gray-300">
          <input type="checkbox" checked={!!editing.hidden} onChange={(e) => set("hidden", e.target.checked)} className="h-4 w-4" />
          Hidden (not visible to customers)
        </label>
      </div>

      <div className="mt-6 flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary"><Save className="h-4 w-4" />{saving ? "Saving…" : "Save product"}</button>
      </div>
    </form>
  );
}

function FormInput({ label, value, onChange, type = "text", placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-gray-300">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className="input-field" />
    </div>
  );
}
