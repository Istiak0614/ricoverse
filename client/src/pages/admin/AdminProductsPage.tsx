// client/src/pages/admin/AdminProductsPage.tsx — catalogue list (hidden products included)
// CR-3: Delete (or archive when it has orders), Restore, and bulk actions on ticked rows.
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { DeleteProductDialog } from '@/components/admin/DeleteProductDialog';
import { ProductsTableView, type ProductFilters } from '@/components/admin/ProductsTableView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import {
  useAdminCategories,
  useAdminProducts,
  useBulkProducts,
  useDeleteCheck,
  useDeleteProduct,
  useRestoreProduct,
  useSaveProduct,
} from '@/hooks/useAdmin';
import type { AdminProductRow } from '@/types/admin';

const STATUSES = ['active', 'hidden', 'archived'] as const;

export function AdminProductsPage() {
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get('status');
  const filters: ProductFilters = {
    search: params.get('search') ?? '',
    status: STATUSES.find((s) => s === rawStatus) ?? 'all',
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
  const remove = useDeleteProduct();
  const restore = useRestoreProduct();
  const bulk = useBulkProducts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<AdminProductRow | null>(null);
  const check = useDeleteCheck(deleting?._id ?? null);
  const busyId = save.isPending
    ? (save.variables?.id ?? null)
    : restore.isPending
      ? (restore.variables ?? null)
      : null;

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
        busyId={busyId}
        onDelete={setDeleting}
        onRestore={(p) => restore.mutate(p._id)}
        selectedIds={selectedIds}
        onSelectedChange={setSelectedIds}
        isBulkBusy={bulk.isPending}
        onBulk={(action) =>
          bulk.mutate({ ids: selectedIds, action }, { onSuccess: () => setSelectedIds([]) })
        }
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
      <DeleteProductDialog
        product={deleting}
        check={check.data}
        isChecking={check.isFetching}
        isDeleting={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting._id, {
            onSuccess: () => {
              setSelectedIds((ids) => ids.filter((id) => id !== deleting._id));
              setDeleting(null);
            },
          })
        }
      />
    </>
  );
}
