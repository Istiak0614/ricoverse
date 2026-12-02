// client/src/pages/ShopPage.tsx
// Shop: filters/sort/page live in the URL (useShopParams), products come from the API (useProducts).
import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { getErrorMessage } from '@/api/axios';
import { ShopView } from '@/components/shop/ShopView';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useCategories, useProducts } from '@/hooks/useProducts';
import { useShopParams } from '@/hooks/useShopParams';
import { getShopHeading } from '@/lib/shopTitle';

export function ShopPage() {
  const { params, hasFilters, setSort, setPage, clearFilters } = useShopParams();
  const products = useProducts(params);
  const categories = useCategories();
  const { title, eyebrow } = getShopHeading(params, categories.data);

  // A page number past the end (e.g. after filters changed) → go back to the last real page
  const totalPage = products.data?.meta.totalPage;
  useEffect(() => {
    if (totalPage && (params.page ?? 1) > totalPage) setPage(totalPage);
  }, [totalPage, params.page, setPage]);

  return (
    <>
      <title>{`${title} — RICOVERSE`}</title>
      <ShopView
        title={title}
        eyebrow={eyebrow}
        products={products.data?.products ?? []}
        meta={products.data?.meta}
        isLoading={products.isPending}
        isRefreshing={products.isPlaceholderData}
        sort={params.sort ?? 'newest'}
        onSortChange={setSort}
        onPageChange={(page) => {
          setPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        emptyAction={
          hasFilters ? (
            <Button variant="outline" onClick={clearFilters}>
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
