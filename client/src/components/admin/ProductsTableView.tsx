// client/src/components/admin/ProductsTableView.tsx
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { formatPrice } from '@/lib/formatPrice';
import { toneFromId } from '@/lib/product';
import type { AdminCategory, AdminProductRow } from '@/types/admin';
import { AdminPageHeader } from './AdminPageHeader';
import { DataTable } from './DataTable';

export interface ProductFilters {
  search: string;
  status: 'active' | 'hidden' | 'all';
  category: string;
  lowStock: boolean;
}

interface ProductsTableViewProps {
  products: AdminProductRow[];
  categories: AdminCategory[];
  isLoading?: boolean;
  filters: ProductFilters;
  onFiltersChange: (filters: ProductFilters) => void;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  onToggleActive: (product: AdminProductRow) => void;
  busyId?: string | null;
}

const field = 'h-10 border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none';

export function ProductsTableView({
  products,
  categories,
  isLoading,
  filters,
  onFiltersChange,
  page,
  totalPages,
  total,
  onPageChange,
  onToggleActive,
  busyId,
}: ProductsTableViewProps) {
  const [text, setText] = useState(filters.search);
  const set = (patch: Partial<ProductFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description={`${total} ${total === 1 ? 'product' : 'products'}`}
        actions={
          <Link
            to="/admin/products/new"
            className="inline-flex h-11 items-center gap-2 bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
          >
            <Plus className="size-4" aria-hidden="true" /> Add product
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form
          role="search"
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            set({ search: text.trim() });
          }}
        >
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by title"
            className={`${field} w-56 border-r-0`}
          />
          <button
            type="submit"
            aria-label="Search"
            className="grid h-10 w-10 place-items-center bg-ink text-paper"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        </form>
        <label className="sr-only" htmlFor="product-status">
          Status
        </label>
        <select
          id="product-status"
          className={field}
          value={filters.status}
          onChange={(e) => set({ status: e.target.value as ProductFilters['status'] })}
        >
          <option value="all">All products</option>
          <option value="active">On sale</option>
          <option value="hidden">Hidden</option>
        </select>
        <label className="sr-only" htmlFor="product-category">
          Category
        </label>
        <select
          id="product-category"
          className={field}
          value={filters.category}
          onChange={(e) => set({ category: e.target.value })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.parent ? `${c.parent.name} › ` : ''}
              {c.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-ink"
            checked={filters.lowStock}
            onChange={(e) => set({ lowStock: e.target.checked })}
          />
          Low stock only
        </label>
      </div>

      <DataTable
        caption="Products"
        rows={products}
        rowKey={(p) => p._id}
        isLoading={isLoading}
        empty="No products match these filters."
        columns={[
          {
            key: 'product',
            header: 'Product',
            cell: (p) => (
              <div className="flex items-center gap-3">
                <div className="aspect-[3/4] w-10 shrink-0 bg-sand">
                  <ProductImage src={p.images[0]} alt="" tone={toneFromId(p._id)} />
                </div>
                <div className="min-w-0">
                  <Link to={`/admin/products/${p._id}`} className="font-medium hover:text-bronze">
                    {p.title}
                  </Link>
                  <p className="text-xs text-muted">{p.category?.name ?? '—'}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'price',
            header: 'Price',
            align: 'right',
            cell: (p) => (
              <span className="font-mono">
                {formatPrice(p.finalPrice)}
                {p.discountPrice != null && (
                  <span className="block text-xs text-muted line-through">
                    {formatPrice(p.price)}
                  </span>
                )}
              </span>
            ),
          },
          {
            key: 'stock',
            header: 'Stock',
            align: 'right',
            cell: (p) => (
              <span className="font-mono">
                {p.totalStock}
                {p.lowStockVariants > 0 && (
                  <span className="block text-xs text-bronze-dark">{p.lowStockVariants} low</span>
                )}
              </span>
            ),
          },
          {
            key: 'sold',
            header: 'Sold',
            align: 'right',
            cell: (p) => <span className="font-mono">{p.soldCount}</span>,
          },
          {
            key: 'status',
            header: 'Status',
            cell: (p) => (
              <span className="flex flex-wrap gap-1">
                <Badge tone={p.isActive ? 'success' : 'cream'}>
                  {p.isActive ? 'On sale' : 'Hidden'}
                </Badge>
                {p.isFeatured && <Badge tone="neutral">Featured</Badge>}
              </span>
            ),
          },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            align: 'right',
            cell: (p) => (
              <span className="flex justify-end gap-4 text-sm">
                <Link
                  to={`/admin/products/${p._id}`}
                  className="underline underline-offset-4 hover:text-bronze"
                >
                  Edit<span className="sr-only"> {p.title}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onToggleActive(p)}
                  disabled={busyId === p._id}
                  className="underline underline-offset-4 hover:text-bronze disabled:opacity-50"
                >
                  {p.isActive ? 'Hide' : 'Show'}
                  <span className="sr-only"> {p.title}</span>
                </button>
              </span>
            ),
          },
        ]}
      />
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          className="mt-6"
        />
      )}
    </div>
  );
}
