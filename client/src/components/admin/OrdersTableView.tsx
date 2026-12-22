// client/src/components/admin/OrdersTableView.tsx
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { PAYMENT_STATUS_LABEL } from '@/lib/orderStatus';
import { formatPhone } from '@/lib/user';
import type { AdminOrderRow } from '@/types/admin';
import type { OrderStatus } from '@/types/order';
import { AdminPageHeader } from './AdminPageHeader';
import { DataTable } from './DataTable';

const TABS: { status?: OrderStatus; label: string }[] = [
  { label: 'All' },
  { status: 'pending', label: 'New' },
  { status: 'processing', label: 'Being prepared' },
  { status: 'shipped', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
  { status: 'cancelled', label: 'Cancelled' },
];

interface OrdersTableViewProps {
  orders: AdminOrderRow[];
  isLoading?: boolean;
  status?: OrderStatus;
  onStatusChange: (status?: OrderStatus) => void;
  search: string;
  onSearch: (search: string) => void;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  /** e.g. the "Refunds to do" panel */
  notice?: React.ReactNode;
}

export function OrdersTableView({
  orders,
  isLoading,
  status,
  onStatusChange,
  search,
  onSearch,
  page,
  totalPages,
  total,
  onPageChange,
  notice,
}: OrdersTableViewProps) {
  const [text, setText] = useState(search);
  return (
    <div>
      <AdminPageHeader
        title="Orders"
        description={`${total} ${total === 1 ? 'order' : 'orders'}`}
      />
      {notice}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              aria-pressed={status === t.status}
              onClick={() => onStatusChange(t.status)}
              className={cn(
                'px-3 py-1.5 text-sm',
                status === t.status ? 'bg-ink text-paper' : 'bg-paper hover:bg-sand/60',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch(text.trim());
          }}
          className="flex"
        >
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Order no., name or phone"
            className="h-10 w-64 border border-r-0 border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="grid h-10 w-10 place-items-center bg-ink text-paper"
            aria-label="Search"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      <DataTable
        caption="Orders"
        rows={orders}
        rowKey={(o) => o._id}
        isLoading={isLoading}
        empty={search ? `No orders match “${search}”.` : 'No orders here yet.'}
        columns={[
          {
            key: 'number',
            header: 'Order',
            cell: (o) => (
              <Link
                to={`/admin/orders/${o.orderNumber}`}
                className="font-mono whitespace-nowrap hover:text-bronze"
              >
                {o.orderNumber}
              </Link>
            ),
          },
          {
            key: 'date',
            header: 'Placed',
            cell: (o) => (
              <span className="text-xs text-ink-soft">{formatDateTime(o.createdAt)}</span>
            ),
          },
          {
            key: 'customer',
            header: 'Customer',
            cell: (o) => (
              <span>
                {o.customer.fullName}
                <span className="block font-mono text-xs text-muted">
                  {formatPhone(o.customer.phone)} · {o.customer.district}
                </span>
              </span>
            ),
          },
          { key: 'items', header: 'Items', align: 'right', cell: (o) => o.itemCount },
          {
            key: 'total',
            header: 'Total',
            align: 'right',
            cell: (o) => (
              <span className="font-mono">
                {formatPrice(o.total)}
                {o.coupon && <span className="block text-xs text-success">{o.coupon.code}</span>}
              </span>
            ),
          },
          {
            key: 'payment',
            header: 'Payment',
            cell: (o) => (
              <span className="text-xs">
                {o.paymentMethod === 'cod' ? 'COD' : 'Online'}
                <span
                  className={cn(
                    'block',
                    o.paymentStatus === 'paid'
                      ? 'text-success'
                      : o.paymentStatus === 'failed'
                        ? 'text-error'
                        : 'text-muted',
                  )}
                >
                  {PAYMENT_STATUS_LABEL[o.paymentStatus]}
                </span>
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            cell: (o) => <OrderStatusBadge status={o.orderStatus} />,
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
