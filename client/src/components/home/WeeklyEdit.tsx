// client/src/components/home/WeeklyEdit.tsx
// "This week's edit": one large feature card plus a 2×2 grid (desktop).
import { ProductCard } from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/product/ProductGrid';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ProductSummary } from '@/types/product';
import { SectionHeading } from './SectionHeading';

interface WeeklyEditProps {
  products: ProductSummary[];
  isLoading?: boolean;
}

export function WeeklyEdit({ products, isLoading }: WeeklyEditProps) {
  if (!isLoading && products.length === 0) return null;
  const [feature, ...rest] = products;

  return (
    <section aria-labelledby="weekly-edit-heading" className="py-16 lg:py-20">
      <div className="container-site">
        <SectionHeading
          id="weekly-edit-heading"
          eyebrow="New arrivals"
          title="This week's edit"
          link={{ label: 'View all', href: '/shop?sort=newest' }}
        />
        <div
          className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:grid-rows-2"
          aria-busy={isLoading || undefined}
        >
          {isLoading ? (
            <>
              <Skeleton className="col-span-2 aspect-[4/5] lg:row-span-2 lg:aspect-auto" />
              {[1, 2, 3, 4].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </>
          ) : (
            <>
              <ProductCard
                product={feature}
                size="large"
                priority
                className="col-span-2 lg:row-span-2"
              />
              {rest.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
