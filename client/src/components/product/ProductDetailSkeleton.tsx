// client/src/components/product/ProductDetailSkeleton.tsx
import { Skeleton } from '@/components/ui/Skeleton';

export function ProductDetailSkeleton() {
  return (
    <div className="container-site py-8 lg:py-12" aria-busy="true" aria-label="Loading product">
      <Skeleton className="h-3 w-48" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-8 h-24 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
