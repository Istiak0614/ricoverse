// client/src/components/wishlist/WishlistView.tsx
// Saved pieces (/account/wishlist). Props only, so it runs on mock data or the API.
import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/product/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import type { ProductSummary } from '@/types/product';

interface WishlistViewProps {
  products: ProductSummary[];
  isLoading?: boolean;
  onRemove: (product: ProductSummary) => void;
}

export function WishlistView({ products, isLoading, onRemove }: WishlistViewProps) {
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3';

  return (
    <section aria-labelledby="wishlist-heading" className="bg-paper p-6 sm:p-8">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2 id="wishlist-heading" className="text-2xl">
          Wishlist
        </h2>
        {products.length > 0 && (
          <p className="font-mono text-xs text-muted">
            {products.length} saved {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className={grid} aria-busy="true" aria-label="Loading your wishlist">
          {[1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart />}
          title="Nothing saved yet"
          description="Tap the heart on any piece to keep it here for later."
          action={
            <Link
              to="/shop"
              className="inline-flex h-11 items-center bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
            >
              Browse the shop
            </Link>
          }
        />
      ) : (
        <ul className={grid}>
          {products.map((product) => (
            <li key={product._id}>
              <ProductCard
                product={product}
                isWishlisted
                onToggleWishlist={() => onRemove(product)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
