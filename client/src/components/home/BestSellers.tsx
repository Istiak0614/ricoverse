// client/src/components/home/BestSellers.tsx
import { ProductCard } from '@/components/product/ProductCard';
import type { ProductSummary } from '@/types/product';
import { SectionHeading } from './SectionHeading';

export function BestSellers({ products }: { products: ProductSummary[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="best-sellers-heading" className="py-16 lg:py-20">
      <div className="container-site">
        <SectionHeading
          id="best-sellers-heading"
          eyebrow="Most loved"
          title="Best sellers"
          link={{ label: 'Shop best sellers', href: '/shop?sort=popular' }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
