// client/src/pages/ShopPage.tsx
// Shop: filters/sort/page live in the URL (useShopParams); products and the sidebar's
// options come from the API (useProducts, useFilterOptions).
import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { getErrorMessage } from '@/api/axios';
import { ActiveFilters } from '@/components/shop/ActiveFilters';
import { FilterPanel } from '@/components/shop/FilterPanel';
import { PageMeta } from '@/components/PageMeta';
import { ShopView } from '@/components/shop/ShopView';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useCategories, useFilterOptions, useProducts } from '@/hooks/useProducts';
import { useShopParams } from '@/hooks/useShopParams';
import { withSelectedOptions } from '@/lib/filterOptions';
import { getShopHeading } from '@/lib/shopTitle';

export function ShopPage() {
  const shop = useShopParams();
  const { params, selected } = shop;
  const products = useProducts(params);
  const filterOptions = useFilterOptions(params);
  const categories = useCategories();
  const { title, eyebrow } = getShopHeading(params, categories.data);
  const options = withSelectedOptions(filterOptions.data, selected);

  // A page number past the end (e.g. after filters changed) → go back to the last real page
  const totalPage = products.data?.meta.totalPage;
  const { setPage } = shop;
  useEffect(() => {
    if (totalPage && (params.page ?? 1) > totalPage) setPage(totalPage);
  }, [totalPage, params.page, setPage]);

  return (
    <>
      <title>{`${title} — RICOVERSE`}</title>
      <PageMeta
        description={`Shop ${title.toLowerCase() === 'shop' ? 'clothing for women, men and kids' : title} at RICOVERSE — designed in Dhaka, cash on delivery across Bangladesh.`}
        // Filters, sort and page all show the same products: one address for Google
        canonicalPath={`/shop${params.gender ? `?gender=${params.gender}` : params.category ? `?category=${params.category}` : ''}`}
      />
      <ShopView
        title={title}
        eyebrow={eyebrow}
        products={products.data?.products ?? []}
        meta={products.data?.meta}
        isLoading={products.isPending}
        isRefreshing={products.isPlaceholderData}
        sort={params.sort ?? 'newest'}
        onSortChange={shop.setSort}
        onPageChange={(page) => {
          setPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        filters={
          <FilterPanel
            options={options}
            isLoading={filterOptions.isPending}
            selected={selected}
            onToggle={shop.toggleList}
            onToggleFlag={shop.toggleFlag}
            onPriceChange={shop.setPrice}
          />
        }
        activeFilters={
          <ActiveFilters
            selected={selected}
            options={options}
            onRemove={shop.toggleList}
            onRemoveFlag={shop.toggleFlag}
            onRemovePrice={() => shop.setPrice({})}
            onClearAll={shop.clearSidebarFilters}
          />
        }
        activeFilterCount={shop.activeFilterCount}
        emptyAction={
          shop.hasFilters ? (
            <Button variant="outline" onClick={shop.clearFilters}>
              Clear filters
            </Button>
          ) : undefined
        }
        error={
          products.isError ? (
            <Alert>
              <p>{getErrorMessage(products.error)}</p>
              <button
                type="button"
                onClick={() => void products.refetch()}
                className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Try again
              </button>
            </Alert>
          ) : undefined
        }
      />
    </>
  );
}
