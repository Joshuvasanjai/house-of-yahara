import { Heart } from "lucide-react";
import type { Product } from "../types";
import { useWishlist } from "../hooks/useWishlist";

export default function ProductCard({
  product,
  onNavigate,
}: {
  product: Product;
  onNavigate: (route: string) => void;
}) {
  const { wishlistIds, toggle } = useWishlist();
  const saved = wishlistIds.has(product.id);

  return (
    <div className="group card overflow-hidden transition-all hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-[var(--color-card)]">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="h-full w-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onClick={() => onNavigate(`/product/${product.id}`)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--color-secondaryText)]">No image</div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggle(product.id);
          }}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-card)] border border-[var(--color-border)] backdrop-blur transition-all"
          aria-label="Toggle wishlist"
        >
          <Heart
            className={`h-5 w-5 ${saved ? "fill-red-500 text-red-500" : "text-[var(--color-secondaryText)]"}`}
          />
        </button>
      </div>
      <div className="p-4">
        {product.category && (
          <p className="mb-1 text-xs uppercase tracking-wider text-[var(--color-secondary)]">{product.category}</p>
        )}
        <h3 className="cursor-pointer font-serif text-lg font-medium text-[var(--color-heading)] hover:text-[var(--color-secondary)]" onClick={() => onNavigate(`/product/${product.id}`)}>
          {product.title}
        </h3>
        <p className="mt-1 text-sm text-[var(--color-secondaryText)] line-clamp-1">{product.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-medium text-[var(--color-heading)]">₹{product.price.toFixed(2)}</span>
          <span className="text-xs text-[var(--color-secondaryText)]">{product.stock} in stock</span>
        </div>
      </div>
    </div>
  );
}
