// client/src/components/shop/ShopView.tsx
// The whole Shop page as props, so it can run on mock data (Frontend) or the API (Integration).
import type { ReactNode } from 'react';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Pagination } from '@/components/ui/Pagination';
import type { PaginationMeta } from '@/types/api';
import type { ProductSort, ProductSummary } from '@/types/product';
import { ShopToolbar } from './ShopToolbar';

export interface ShopViewProps {
  title: string;
  eyebrow?: string;
  description?: string;
  products: ProductSummary[];
  meta?: PaginationMeta;
  isLoading?: boolean;
  /** A new page or sort is loading while the old results stay visible */
  isRefreshing?: boolean;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
  onPageChange: (page: number) => void;
  /** e.g. a "Clear filters" link when there are no results */
  emptyAction?: ReactNode;
  /** Error banner with retry, shown instead of the grid */
  error?: ReactNode;
}

export function ShopView({
  title,
  eyebrow = 'Shop',
  description,
  products,
  meta,
  isLoading,
  isRefreshing,
  sort,
  onSortChange,
  onPageChange,
  emptyAction,
  error,
}: ShopViewProps) {
  return (
    <div className="container-site py-10 lg:py-14">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />

      <header className="mt-6 mb-8 max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-ink-soft">{description}</p>}
      </header>

      <ShopToolbar
        total={isLoading ? undefined : meta?.total}
        sort={sort}
        onSortChange={onSortChange}
      />

      <div className="mt-8">
        {error ?? (
          <ProductGrid
            products={products}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            skeletonCount={meta?.limit ?? 12}
            emptyAction={emptyAction}
          />
        )}
      </div>

      {meta && !error && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPage}
          onPageChange={onPageChange}
          className="mt-14"
        />
      )}
    </div>
  );
}
