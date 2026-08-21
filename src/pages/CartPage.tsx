import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, Tag } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { CartItem, DiscountCode } from "../types";

export default function CartPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [discount, setDiscount] = useState<DiscountCode | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponChecking, setCouponChecking] = useState(false);

  const loadCart = async () => {
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("cart_items")
      .select("*, product:products(*)")
      .eq("user_id", user.id);
    setItems((data ?? []) as unknown as CartItem[]);
    setLoading(false);
  };

  useEffect(() => { loadCart(); }, [user]);

  const updateQty = async (id: string, qty: number) => {
    if (qty < 1) return;
    await supabase.from("cart_items").update({ quantity: qty }).eq("id", id);
    loadCart();
  };

  const removeItem = async (id: string) => {
    await supabase.from("cart_items").delete().eq("id", id);
    loadCart();
  };

  const applyCoupon = async () => {
    setCouponError(null);
    setDiscount(null);
    if (!couponInput.trim()) return;
    setCouponChecking(true);
    const { data } = await supabase
      .from("discount_codes")
      .select("*")
      .eq("code", couponInput.trim().toUpperCase())
      .eq("active", true)
      .maybeSingle();
    setCouponChecking(false);
    if (!data) {
      setCouponError("Invalid or expired discount code.");
      return;
    }
    const dc = data as DiscountCode;
    if (dc.expires_at && new Date(dc.expires_at) < new Date()) {
      setCouponError("This code has expired.");
      return;
    }
    const rawSubtotal = items.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0);
    if (dc.min_order > 0 && rawSubtotal < dc.min_order) {
      setCouponError(`Minimum order of ₹${dc.min_order.toFixed(2)} required for this code.`);
      return;
    }
    setDiscount(dc);
  };

  const subtotal = items.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0);
  const discountAmount = discount ? (subtotal * discount.percentage) / 100 : 0;
  const afterDiscount = subtotal - discountAmount;
  const shipping = afterDiscount > 100 ? 0 : 9.95;
  const total = afterDiscount + shipping;

  const checkout = async () => {
    if (!user) { onNavigate("/auth/signin"); return; }
    setPlacing(true);
    setError(null);
    try {
      const { data: order, error: orderErr } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          status: "pending",
          total,
          discount_code: discount?.code ?? null,
          discount_amount: discountAmount,
          shipping_address: {},
        })
        .select()
        .single();
      if (orderErr) throw orderErr;

      await supabase.from("order_items").insert(
        items.map((i) => ({
          order_id: order.id,
          product_id: i.product_id,
          title: i.product?.title ?? "Item",
          price: i.product?.price ?? 0,
          quantity: i.quantity,
        }))
      );

      await supabase.from("order_status_history").insert({
        order_id: order.id,
        status: "pending",
        note: "Order placed",
      });

      try {
        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-confirmation`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({ orderId: order.id, email: user.email, total }),
        });
      } catch {
        // non-blocking — order still placed
      }

      await supabase.from("cart_items").delete().eq("user_id", user.id);
      onNavigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setPlacing(false);
    }
  };

  if (!user)
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-ink-300" />
        <h1 className="mt-4 font-serif text-3xl font-semibold">Your cart is waiting</h1>
        <p className="mt-2 text-[var(--color-secondaryText)]">Sign in to view your cart and check out.</p>
        <button onClick={() => onNavigate("/auth/signin")} className="btn-primary mt-6">Sign in</button>
      </div>
    );

  if (loading) return <div className="mx-auto max-w-3xl px-6 py-20 text-center text-[var(--color-secondaryText)]">Loading cart…</div>;

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-ink-300" />
        <h1 className="mt-4 font-serif text-3xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-[var(--color-secondaryText)]">Browse the collection and add something you love.</p>
        <button onClick={() => onNavigate("/")} className="btn-primary mt-6">Shop now</button>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="mb-8 font-serif text-4xl font-semibold">Your cart</h1>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div key={item.id} className="card flex items-center gap-4 p-4">
              <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-[var(--color-card)] border border-[var(--color-border)]">
                {item.product?.image_url && (
                  <img src={item.product.image_url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-lg font-medium text-[var(--color-heading)]">{item.product?.title}</h3>
                <p className="text-sm text-[var(--color-secondaryText)]">₹{item.product?.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center rounded-full border border-[var(--color-border)]">
                <button onClick={() => updateQty(item.id, item.quantity - 1)} className="px-2 py-1 text-[var(--color-secondaryText)]" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                <span className="px-3 text-sm text-[var(--color-text)]">{item.quantity}</span>
                <button onClick={() => updateQty(item.id, item.quantity + 1)} className="px-2 py-1 text-[var(--color-secondaryText)]" aria-label="Increase"><Plus className="h-3 w-3" /></button>
              </div>
              <p className="w-20 text-right font-medium text-[var(--color-heading)]">₹{((item.product?.price ?? 0) * item.quantity).toFixed(2)}</p>
              <button onClick={() => removeItem(item.id)} className="text-[var(--color-secondaryText)] hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {/* Discount code */}
          <div className="card p-5">
            <p className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--color-text)]"><Tag className="h-4 w-4" /> Discount code</p>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code"
                className="input-field flex-1 py-2"
              />
              <button onClick={applyCoupon} disabled={couponChecking} className="btn-secondary px-4 py-2 text-sm">
                {couponChecking ? "…" : "Apply"}
              </button>
            </div>
            {couponError && <p className="mt-2 text-xs text-red-600">{couponError}</p>}
            {discount && (
              <p className="mt-2 text-xs font-medium text-emerald-600">{discount.code} — {discount.percentage}% off applied!</p>
            )}
          </div>

          {/* Summary */}
          <div className="card p-6">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-heading)]">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[var(--color-secondaryText)]">Subtotal</span><span className="text-[var(--color-text)]">₹{subtotal.toFixed(2)}</span></div>
              {discount && (
                <div className="flex justify-between text-emerald-600"><span>Discount ({discount.percentage}%)</span><span>-₹{discountAmount.toFixed(2)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-[var(--color-secondaryText)]">Shipping</span><span className="text-[var(--color-text)]">{shipping === 0 ? "Free" : `₹${shipping.toFixed(2)}`}</span></div>
              <div className="mt-2 flex justify-between border-t border-[var(--color-border)] pt-2 text-base font-semibold text-[var(--color-heading)]"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
            </div>
            {error && <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
            <button onClick={checkout} disabled={placing} className="btn-primary mt-6 w-full">
              {placing ? "Placing order…" : "Place order"}
            </button>
            <p className="mt-3 text-center text-xs text-ink-400">Free shipping on orders over ₹100</p>
          </div>
        </div>
      </div>
    </div>
  );
}
