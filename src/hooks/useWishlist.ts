import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export function useWishlist() {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("wishlists")
      .select("product_id")
      .eq("user_id", user.id);
    setWishlistIds(new Set((data ?? []).map((w) => w.product_id)));
  }, [user]);

  useEffect(() => {
    if (user) load();
    else setWishlistIds(new Set());
  }, [user, load]);

  const toggle = useCallback(
    async (productId: string) => {
      if (!user) return false;
      setLoading(true);
      if (wishlistIds.has(productId)) {
        await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
      } else {
        await supabase.from("wishlists").insert({
          user_id: user.id,
          product_id: productId,
        });
        setWishlistIds((prev) => new Set(prev).add(productId));
      }
      setLoading(false);
      return true;
    },
    [user, wishlistIds]
  );

  return { wishlistIds, toggle, loading, reload: load };
}
