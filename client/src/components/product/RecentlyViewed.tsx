// client/src/components/product/RecentlyViewed.tsx — "Recently viewed" row (CR-3)
import type { ProductSummary } from '@/types/product';
import { ProductGrid } from './ProductGrid';

interface RecentlyViewedProps {
  products: ProductSummary[];
  isLoading?: boolean;
  onClear?: () => void;
}

export function RecentlyViewed({ products, isLoading, onClear }: RecentlyViewedProps) {
  if (!isLoading && products.length === 0) return null;
  return (
    <section aria-labelledby="recent-heading" className="mt-20 border-t border-line pt-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Pick up where you left off</p>
          <h2 id="recent-heading" className="mt-2 text-3xl">
            Recently viewed
          </h2>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Clear
          </button>
        )}
      </div>
      <ProductGrid products={products.slice(0, 4)} isLoading={isLoading} skeletonCount={4} />
    </section>
  );
}
