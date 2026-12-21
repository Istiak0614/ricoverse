// client/src/components/orders/OrderDetailView.tsx
// /account/orders/:orderNumber — tracking timeline, items, address, payment, cancel.
import { useState } from 'react';
import { Link } from 'react-router';
import { AddressText } from '@/components/checkout/AddressCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { formatDateTime } from '@/lib/formatDate';
import { canCustomerCancel, needsOnlinePayment } from '@/lib/orderStatus';
import type { Order } from '@/types/order';
import { OrderItemsList } from './OrderItemsList';
import { PaymentDuePanel, type PaymentDuePanelProps } from './PaymentDuePanel';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderTimeline } from './OrderTimeline';
import { OrderTotals } from './OrderTotals';

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Ordered the wrong size or colour',
  'Found a better price',
  'Delivery takes too long',
  'Other',
];

interface OrderDetailViewProps {
  order: Order;
  onCancel?: (reason: string) => void;
  isCancelling?: boolean;
  /** Online orders that still need paying (WEB-8) */
  payment?: Omit<PaymentDuePanelProps, 'order'>;
}

const heading = 'mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase';

export function OrderDetailView({ order, onCancel, isCancelling, payment }: OrderDetailViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const cancellable = onCancel && canCustomerCancel(order);

  return (
    <div className="space-y-6">
      {payment && needsOnlinePayment(order) && <PaymentDuePanel order={order} {...payment} />}
      <section aria-labelledby="order-heading" className="bg-paper p-6 sm:p-8">
        <Link
          to="/account/orders"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← All orders
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="order-heading" className="font-mono text-xl">
              {order.orderNumber}
            </h2>
            <p className="text-xs text-muted">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.orderStatus} />
        </div>

        <div className="mt-8 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className={heading}>Tracking</h3>
            <OrderTimeline order={order} />
          </div>
          <div className="space-y-8">
            <div>
              <h3 className={heading}>Delivering to</h3>
              <AddressText address={order.shippingAddress} />
              <p className="mt-2 text-xs text-muted">
                {order.shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery'}
              </p>
            </div>
            {order.note && (
              <div>
                <h3 className={heading}>Your note</h3>
                <p className="text-sm text-ink-soft">{order.note}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="order-items" className="bg-paper p-6 sm:p-8">
        <h3 id="order-items" className={heading}>
          Items
        </h3>
        <OrderItemsList items={order.items} reviewable={order.orderStatus === 'delivered'} />
        <div className="mt-6 border-t border-line pt-5 md:ml-auto md:max-w-xs">
          <OrderTotals order={order} />
        </div>
      </section>

      {cancellable && (
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-soft">
            Changed your mind? You can cancel until we start preparing it.
          </p>
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>
            Cancel order
          </Button>
        </div>
      )}

      {cancellable && (
        <Modal
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          title="Cancel this order?"
          description={`Order ${order.orderNumber} will be cancelled and the pieces released.`}
          size="sm"
          footer={
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
                Keep order
              </Button>
              <Button
                isLoading={isCancelling}
                onClick={() => {
                  onCancel(reason);
                  setConfirmOpen(false);
                }}
              >
                Cancel order
              </Button>
            </div>
          }
        >
          <Select
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={CANCEL_REASONS.map((r) => ({ value: r, label: r }))}
          />
        </Modal>
      )}
    </div>
  );
}
