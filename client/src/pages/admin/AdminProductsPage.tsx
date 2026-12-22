// client/src/pages/admin/AdminProductsPage.tsx — catalogue list (hidden products included)
import { useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { ProductsTableView, type ProductFilters } from '@/components/admin/ProductsTableView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminCategories, useAdminProducts, useSaveProduct } from '@/hooks/useAdmin';

export function AdminProductsPage() {
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get('status');
  const filters: ProductFilters = {
    search: params.get('search') ?? '',
    status: rawStatus === 'active' || rawStatus === 'hidden' ? rawStatus : 'all',
    category: params.get('category') ?? '',
    lowStock: params.get('lowStock') === 'true',
  };
  const page = Math.max(1, Number(params.get('page')) || 1);

  const { data, isLoading, error } = useAdminProducts({
    page,
    search: filters.search || undefined,
    status: filters.status,
    category: filters.category || undefined,
    lowStock: filters.lowStock,
  });
  const { data: categories = [] } = useAdminCategories();
  const save = useSaveProduct();

  const setFilters = (f: ProductFilters, nextPage = 1) => {
    const p = new URLSearchParams();
    if (f.search) p.set('search', f.search);
    if (f.status !== 'all') p.set('status', f.status);
    if (f.category) p.set('category', f.category);
    if (f.lowStock) p.set('lowStock', 'true');
    if (nextPage > 1) p.set('page', String(nextPage));
    setParams(p);
  };

  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <ProductsTableView
        products={data?.rows ?? []}
        categories={categories}
        isLoading={isLoading}
        filters={filters}
        onFiltersChange={(f) => setFilters(f)}
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.total ?? 0}
        onPageChange={(p) => setFilters(filters, p)}
        busyId={save.isPending ? (save.variables?.id ?? null) : null}
        onToggleActive={(product) =>
          save.mutate(
            { id: product._id, input: { isActive: !product.isActive } },
            {
              onSuccess: (p) =>
                toast.success(
                  p.isActive
                    ? `${p.title} is back in the shop`
                    : `${p.title} is hidden from the shop`,
                ),
              onError: (e) => toast.error(getErrorMessage(e)),
            },
          )
        }
      />
    </>
  );
}
