import { useEffect, useState } from "react";
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../hooks/useWishlist";
import type { Product } from "../types";
import Reviews from "../components/Reviews";

export default function ProductPage({
  productId,
  onNavigate,
}: {
  productId: string;
  onNavigate: (route: string) => void;
}) {
  const { user } = useAuth();
  const { wishlistIds, toggle } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && data) setProduct(data as Product);
        else setError("Product not found.");
        setLoading(false);
      });
  }, [productId]);

  const addToCart = async () => {
    if (!user) { onNavigate("/auth/signin"); return; }
    if (!product) return;
    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("product_id", product.id)
      .maybeSingle();
    if (existing) {
      await supabase.from("cart_items").update({ quantity: existing.quantity + qty }).eq("id", existing.id);
    } else {
      await supabase.from("cart_items").insert({ user_id: user.id, product_id: product.id, quantity: qty });
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-20 text-center text-[var(--color-secondaryText)]">Loading…</div>;
  if (error || !product)
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="text-[var(--color-secondaryText)]">{error ?? "Product not found."}</p>
        <button onClick={() => onNavigate("/")} className="btn-primary mt-4">Back to shop</button>
      </div>
    );

  const saved = wishlistIds.has(product.id);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <button onClick={() => onNavigate("/")} className="btn-ghost mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </button>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)]">
          {product.image_url && (
            <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
          )}
          <button
            onClick={() => toggle(product.id)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card)] border border-[var(--color-border)] backdrop-blur transition-all"
            aria-label="Toggle wishlist"
          >
            <Heart className={`h-5 w-5 ${saved ? "fill-red-500 text-red-500" : "text-[var(--color-secondaryText)]"}`} />
          </button>
        </div>

        <div className="flex flex-col">
          {product.category && (
            <p className="mb-2 text-xs uppercase tracking-widest text-[var(--color-secondary)]">{product.category}</p>
          )}
          <h1 className="font-serif text-4xl font-semibold text-[var(--color-heading)]">{product.title}</h1>
          <p className="mt-4 text-lg text-[var(--color-secondaryText)]">{product.description}</p>
          <p className="mt-6 font-serif text-3xl font-medium text-[var(--color-heading)]">₹{product.price.toFixed(2)}</p>
          <p className="mt-1 text-sm text-[var(--color-secondaryText)]">{product.stock} available</p>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center rounded-full border border-[var(--color-border)]">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-[var(--color-secondaryText)] hover:text-[var(--color-heading)]" aria-label="Decrease">
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-medium text-[var(--color-text)]">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2 text-[var(--color-secondaryText)] hover:text-[var(--color-heading)]" aria-label="Increase">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={addToCart} className="btn-primary flex-1">
              <ShoppingBag className="h-4 w-4" />
              {added ? "Added to cart!" : "Add to cart"}
            </button>
          </div>

          {added && (
            <button onClick={() => onNavigate("/cart")} className="mt-3 text-sm font-medium text-[var(--color-secondary)] underline">
              View cart →
            </button>
          )}
        </div>
      </div>

      <Reviews productId={product.id} />
    </div>
  );
}
