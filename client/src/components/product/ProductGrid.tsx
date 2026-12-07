// client/src/components/product/ProductGrid.tsx
// Grid of product cards with loading and empty states. Used by Shop, search and wishlist.
import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import type { ProductSummary } from '@/types/product';
import { ProductCard } from './ProductCard';

export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[3/4] w-full" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  );
}

interface ProductGridProps {
  products: ProductSummary[];
  isLoading?: boolean;
  /** Number of skeleton cards while loading */
  skeletonCount?: number;
  /** Shown when there are no products, e.g. a "Clear filters" button */
  emptyAction?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Dim the grid while a new page loads in the background */
  isRefreshing?: boolean;
  className?: string;
}

export function ProductGrid({
  products,
  isLoading,
  skeletonCount = 8,
  emptyAction,
  emptyTitle = 'No pieces match',
  emptyDescription = 'Try removing a filter or searching for something else.',
  isRefreshing,
  className,
}: ProductGridProps) {
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4';

  if (isLoading) {
    return (
      <div className={cn(grid, className)} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  return (
    <div
      className={cn(grid, 'transition-opacity', isRefreshing && 'opacity-60', className)}
      aria-busy={isRefreshing || undefined}
    >
      {products.map((product, index) => (
        <ProductCard key={product._id} product={product} priority={index < 4} />
      ))}
    </div>
  );
}
