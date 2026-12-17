// client/src/components/orders/OrdersListView.tsx
// /account/orders
import { Package } from 'lucide-react';
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { kindFromCategory, toneFromId } from '@/lib/product';
import type { OrderListItem } from '@/types/order';
import { OrderStatusBadge } from './OrderStatusBadge';

interface OrdersListViewProps {
  orders: OrderListItem[];
  isLoading?: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function OrdersListView({
  orders,
  isLoading,
  page,
  totalPages,
  onPageChange,
}: OrdersListViewProps) {
  return (
    <section aria-labelledby="orders-heading" className="bg-paper p-6 sm:p-8">
      <h2 id="orders-heading" className="mb-8 text-2xl">
        Orders
      </h2>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading your orders">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title="No orders yet"
          description="When you place an order, you can track it here."
          action={
            <Link
              to="/shop?sort=newest"
              className="inline-flex h-11 items-center bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
            >
              Shop new arrivals
            </Link>
          }
        />
      ) : (
        <>
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order._id}>
                <article className="relative flex flex-col gap-4 border border-line p-5 transition-colors hover:border-ink sm:flex-row sm:items-center">
                  <div className="flex shrink-0 -space-x-3" aria-hidden="true">
                    {order.preview.map((p, i) => (
                      <div key={i} className="aspect-[3/4] w-12 border-2 border-paper bg-sand">
                        <ProductImage
                          src={p.image ?? undefined}
                          alt=""
                          tone={toneFromId(p.productId)}
                          kind={kindFromCategory(p.category)}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-mono text-sm">
                      <Link
                        to={`/account/orders/${order.orderNumber}`}
                        className="after:absolute after:inset-0 hover:text-bronze"
                      >
                        {order.orderNumber}
                      </Link>
                    </h3>
                    <p className="text-xs text-muted">
                      {formatDate(order.createdAt)} · {order.itemCount}{' '}
                      {order.itemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                    <OrderStatusBadge status={order.orderStatus} />
                    <p className="font-mono text-sm">{formatPrice(order.total)}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
              className="mt-8"
            />
          )}
        </>
      )}
    </section>
  );
}
