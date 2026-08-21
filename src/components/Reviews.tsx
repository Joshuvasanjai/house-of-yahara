import { useEffect, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { Review } from "../types";

export default function Reviews({ productId }: { productId: string }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    setReviews((data ?? []) as Review[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, [productId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      user_id: user.id,
      rating,
      comment: comment || null,
    });
    setSubmitting(false);
    if (error) {
      setError(error.message.includes("unique") ? "You've already reviewed this product." : error.message);
    } else {
      setComment("");
      setRating(5);
      load();
    }
  };

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="mt-12 border-t border-[var(--color-border)] pt-8">
      <h2 className="font-serif text-2xl font-medium tracking-tight text-[var(--color-heading)]">Reviews</h2>
      {reviews.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "fill-amber-400 text-amber-400" : "text-[var(--color-border)]"}`} />
            ))}
          </div>
          <span className="text-sm text-[var(--color-secondaryText)]">{avg.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? "s" : ""}</span>
        </div>
      )}

      {user && (
        <form onSubmit={submit} className="card mt-6 space-y-3 p-5">
          <h3 className="font-medium text-[var(--color-heading)]">Write a review</h3>
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} type="button" onClick={() => setRating(i + 1)} aria-label={`${i + 1} stars`}>
                <Star className={`h-6 w-6 transition-colors ${i < rating ? "fill-amber-400 text-amber-400" : "text-[var(--color-border)] hover:text-amber-300"}`} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="input-field min-h-[80px]"
            placeholder="Share your thoughts on this product…"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Submitting…" : "Submit review"}
          </button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-[var(--color-secondaryText)]">Loading reviews…</p>
        ) : reviews.length === 0 ? (
          <p className="text-[var(--color-secondaryText)]">No reviews yet. Be the first to share your thoughts.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-[var(--color-border)]"}`} />
                  ))}
                </div>
                <span className="text-xs text-[var(--color-secondaryText)]">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="mt-2 text-sm text-[var(--color-text)]">{r.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
