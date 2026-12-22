// client/src/components/admin/AdminOrderView.tsx
// One order in the back office: move it forward, cancel, mark paid, record a refund.
import { useState } from 'react';
import { Link } from 'react-router';
import { AddressText } from '@/components/checkout/AddressCard';
import { OrderItemsList } from '@/components/orders/OrderItemsList';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { OrderTotals } from '@/components/orders/OrderTotals';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CAN_CANCEL, NEXT_STEPS } from '@/lib/admin';
import { formatDateTime } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { formatPhone } from '@/lib/user';
import type { AdminOrder } from '@/types/admin';
import type { OrderStatus } from '@/types/order';

type Action =
  | { kind: 'status'; status: Exclude<OrderStatus, 'pending'>; label: string }
  | { kind: 'payment'; paymentStatus: 'paid' | 'refunded'; label: string };

interface AdminOrderViewProps {
  order: AdminOrder;
  onStatus: (status: Exclude<OrderStatus, 'pending'>, note?: string) => Promise<unknown>;
  onPayment: (paymentStatus: 'paid' | 'refunded', note?: string) => Promise<unknown>;
  isSaving?: boolean;
  error?: string | null;
}

const panel = 'border border-line bg-paper p-6';
const heading = 'mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase';

export function AdminOrderView({
  order,
  onStatus,
  onPayment,
  isSaving,
  error,
}: AdminOrderViewProps) {
  const [action, setAction] = useState<Action | null>(null);
  const [note, setNote] = useState('');

  const unpaidOnline = order.paymentMethod === 'sslcommerz' && order.paymentStatus !== 'paid';
  const steps = order.orderStatus === 'cancelled' ? [] : NEXT_STEPS[order.orderStatus];
  const canCancel = CAN_CANCEL.includes(order.orderStatus);
  const canMarkPaid =
    order.paymentMethod === 'cod' &&
    order.paymentStatus === 'unpaid' &&
    order.orderStatus !== 'cancelled';
  const needsRefund =
    order.payments.some((p) => p.needsReview) ||
    (order.orderStatus === 'cancelled' && order.paymentStatus === 'paid');

  const open = (a: Action) => {
    setNote('');
    setAction(a);
  };
  const confirm = async () => {
    if (!action) return;
    try {
      if (action.kind === 'status') await onStatus(action.status, note.trim() || undefined);
      else await onPayment(action.paymentStatus, note.trim() || undefined);
      setAction(null);
    } catch {
      // error is shown on the page; keep the dialog so the note isn't lost
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/orders"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← All orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl">{order.orderNumber}</h1>
            <p className="text-xs text-muted">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.orderStatus} />
        </div>
      </div>

      {error && <Alert>{error}</Alert>}
      {needsRefund && order.paymentStatus === 'paid' && (
        <Alert tone="warning">
          This order was paid online but is cancelled. Refund {formatPrice(order.total)} in the
          SSLCommerz merchant panel, then record it here.
        </Alert>
      )}

      <section aria-labelledby="actions-heading" className={panel}>
        <h2 id="actions-heading" className={heading}>
          Next step
        </h2>
        {unpaidOnline && order.orderStatus === 'pending' && (
          <p className="mb-4 text-sm text-bronze-dark">
            Waiting for the online payment. You can prepare it once it's paid.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {steps.map((s) => (
            <Button
              key={s.status}
              onClick={() => open({ kind: 'status', ...s })}
              disabled={unpaidOnline}
            >
              {s.label}
            </Button>
          ))}
          {canMarkPaid && order.orderStatus !== 'shipped' && (
            <Button
              variant="outline"
              onClick={() =>
                open({ kind: 'payment', paymentStatus: 'paid', label: 'Mark cash received' })
              }
            >
              Mark cash received
            </Button>
          )}
          {needsRefund && order.paymentStatus === 'paid' && (
            <Button
              variant="outline"
              onClick={() =>
                open({ kind: 'payment', paymentStatus: 'refunded', label: 'Record refund' })
              }
            >
              Record refund
            </Button>
          )}
          {canCancel && (
            <Button
              variant="ghost"
              onClick={() => open({ kind: 'status', status: 'cancelled', label: 'Cancel order' })}
            >
              Cancel order
            </Button>
          )}
          {steps.length === 0 && !canCancel && !needsRefund && (
            <p className="text-sm text-ink-soft">
              {order.orderStatus === 'delivered'
                ? 'Delivered — nothing left to do.'
                : 'This order is closed.'}
            </p>
          )}
        </div>
        {order.paymentMethod === 'cod' &&
          order.orderStatus === 'shipped' &&
          order.paymentStatus === 'unpaid' && (
            <p className="mt-3 text-xs text-muted">
              Marking it delivered also marks the cash as received.
            </p>
          )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="items-heading" className={panel}>
          <h2 id="items-heading" className={heading}>
            Items
          </h2>
          <OrderItemsList items={order.items} />
          <div className="mt-6 border-t border-line pt-5 md:ml-auto md:max-w-xs">
            <OrderTotals order={order} />
          </div>
        </section>
        <div className="space-y-6">
          <section aria-labelledby="customer-heading" className={panel}>
            <h2 id="customer-heading" className={heading}>
              Customer
            </h2>
            <p className="text-sm">{order.user?.name || 'No name on account'}</p>
            {order.user?.email && <p className="text-xs text-ink-soft">{order.user.email}</p>}
            {order.user?.phone && (
              <p className="font-mono text-xs text-ink-soft">{formatPhone(order.user.phone)}</p>
            )}
            <h3 className="mt-5 mb-2 font-mono text-eyebrow text-ink-soft uppercase">Deliver to</h3>
            <AddressText address={order.shippingAddress} />
            <p className="mt-2 text-xs text-muted">
              {order.shippingMethod === 'express' ? 'Express' : 'Standard'} ·{' '}
              {order.shippingZone === 'inside_dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}
            </p>
            {order.note && (
              <p className="mt-4 bg-cream p-3 text-sm">
                <span className="font-medium">Customer note: </span>
                {order.note}
              </p>
            )}
          </section>
          <section aria-labelledby="timeline-heading" className={panel}>
            <h2 id="timeline-heading" className={heading}>
              Tracking
            </h2>
            <OrderTimeline order={order} />
          </section>
        </div>
      </div>

      {order.payments.length > 0 && (
        <section aria-labelledby="payments-heading" className={panel}>
          <h2 id="payments-heading" className={heading}>
            Online payment attempts
          </h2>
          <ul className="divide-y divide-line text-sm">
            {order.payments.map((p) => (
              <li key={p._id} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="font-mono text-xs">{p.tranId}</span>
                <span>
                  {p.status}
                  {p.cardType && <span className="text-muted"> · {p.cardType}</span>}
                  {p.failureReason && <span className="text-muted"> · {p.failureReason}</span>}
                  {p.needsReview && <span className="text-error"> · refund needed</span>}
                </span>
                <span className="text-xs text-muted">
                  {formatDateTime(p.paidAt ?? p.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {order.adminLog && order.adminLog.length > 0 && (
        <section aria-labelledby="log-heading" className={panel}>
          <h2 id="log-heading" className={heading}>
            Staff log
          </h2>
          <ul className="space-y-2 text-sm">
            {order.adminLog.map((l, i) => (
              <li key={i}>
                <span className="font-mono text-xs text-muted">{formatDateTime(l.at)}</span> ·{' '}
                {l.action}
                {l.note && <span className="text-ink-soft"> — {l.note}</span>}
                <span className="text-xs text-muted">
                  {' '}
                  ({l.by?.name || l.by?.email || 'admin'})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={action !== null}
        onClose={() => setAction(null)}
        title={action ? `${action.label}?` : ''}
        description={`Order ${order.orderNumber}`}
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setAction(null)}>
              Back
            </Button>
            <Button onClick={confirm} isLoading={isSaving}>
              {action?.label}
            </Button>
          </div>
        }
      >
        <label
          htmlFor="admin-note"
          className="mb-1.5 block font-mono text-eyebrow text-ink-soft uppercase"
        >
          {action?.kind === 'status' && action.status === 'cancelled'
            ? 'Reason (shown to the customer)'
            : 'Note (optional)'}
        </label>
        <textarea
          id="admin-note"
          rows={3}
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={
            action?.kind === 'status' && action.status === 'shipped'
              ? 'e.g. Pathao, tracking 12345'
              : ''
          }
          className="w-full border border-line bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
        />
        {action?.kind === 'status' && action.status === 'cancelled' && (
          <p className="mt-2 text-xs text-muted">The pieces go back on sale.</p>
        )}
      </Modal>
    </div>
  );
}
