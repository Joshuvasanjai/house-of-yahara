import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { WishlistItem } from "../types";
import ProductCard from "../components/ProductCard";

export default function WishlistPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("wishlists")
      .select("*, product:products(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems((data ?? []) as unknown as WishlistItem[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  if (!user)
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Heart className="mx-auto h-12 w-12 text-[var(--color-secondaryText)]" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--color-heading)]">Your wishlist</h1>
        <p className="mt-2 text-[var(--color-secondaryText)]">Sign in to save items you love.</p>
        <button onClick={() => onNavigate("/auth/signin")} className="btn-primary mt-6">Sign in</button>
      </div>
    );

  if (loading) return <div className="mx-auto max-w-5xl px-6 py-20 text-center text-[var(--color-secondaryText)]">Loading…</div>;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 font-serif text-4xl font-semibold text-[var(--color-heading)]">Your wishlist</h1>
      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-[var(--color-secondaryText)]" />
          <p className="mt-3 text-[var(--color-secondaryText)]">No saved items yet. Tap the heart on any product to save it here.</p>
          <button onClick={() => onNavigate("/")} className="btn-primary mt-6">Browse products</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => item.product && (
            <ProductCard key={item.id} product={item.product} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}
