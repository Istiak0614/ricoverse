// client/src/components/shop/ShopView.tsx
// The whole Shop page as props, so it can run on mock data (Frontend) or the API (Integration).
// Desktop (lg+): filter sidebar on the left. Smaller screens: a Filters button opens a drawer.
import { useState, type ReactNode } from 'react';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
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
  /** A new page, sort or filter is loading while the old results stay visible */
  isRefreshing?: boolean;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
  onPageChange: (page: number) => void;
  /** The filter controls (FilterPanel). Rendered in the sidebar and in the mobile drawer. */
  filters?: ReactNode;
  /** Chips for applied filters (ActiveFilters) */
  activeFilters?: ReactNode;
  activeFilterCount?: number;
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
  filters,
  activeFilters,
  activeFilterCount,
  emptyAction,
  error,
}: ShopViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="container-site py-10 lg:py-14">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />

      <header className="mt-6 mb-8 max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-ink-soft">{description}</p>}
      </header>

      <div className={filters ? 'lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10' : undefined}>
        {filters && (
          <aside aria-label="Filters" className="hidden lg:block">
            <h2 className="eyebrow mb-1 pt-4">Filter by</h2>
            {filters}
          </aside>
        )}

        <div className="min-w-0">
          <ShopToolbar
            total={isLoading ? undefined : meta?.total}
            sort={sort}
            onSortChange={onSortChange}
            onOpenFilters={filters ? () => setDrawerOpen(true) : undefined}
            activeFilterCount={activeFilterCount}
          />

          {activeFilters && <div className="mt-4">{activeFilters}</div>}

          <div className="mt-8">
            {error ?? (
              <ProductGrid
                products={products}
                isLoading={isLoading}
                isRefreshing={isRefreshing}
                skeletonCount={meta?.limit ?? 12}
                emptyAction={emptyAction}
                className="xl:grid-cols-3"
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
      </div>

      {filters && (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Filters"
          side="left"
          footer={
            <Button fullWidth onClick={() => setDrawerOpen(false)}>
              {meta && !isLoading
                ? `Show ${meta.total} ${meta.total === 1 ? 'piece' : 'pieces'}`
                : 'Show results'}
            </Button>
          }
        >
          <div className="px-5">{filters}</div>
        </Drawer>
      )}
    </div>
  );
}
