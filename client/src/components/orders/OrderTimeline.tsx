// client/src/components/orders/OrderTimeline.tsx
// Tracking steps: Order placed → Being prepared → On the way → Delivered.
// Done steps show when they happened (from statusHistory). Cancelled orders stop where they were.
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/formatDate';
import { TRACKING_STEPS } from '@/lib/orderStatus';
import type { Order } from '@/types/order';

type TimelineOrder = Pick<Order, 'orderStatus' | 'statusHistory' | 'cancelReason'>;

export function OrderTimeline({ order }: { order: TimelineOrder }) {
  const cancelled = order.orderStatus === 'cancelled';
  const reachedAt = (status: string) =>
    [...order.statusHistory].reverse().find((h) => h.status === status)?.at;
  // Index of the last step reached (for cancelled orders: the last one before cancelling)
  const current = TRACKING_STEPS.reduce(
    (last, step, i) => (reachedAt(step.status) || order.orderStatus === step.status ? i : last),
    0,
  );
  const cancelledAt = reachedAt('cancelled');

  return (
    <ol className="relative space-y-0" aria-label="Order progress">
      {TRACKING_STEPS.map((step, i) => {
        if (cancelled && i > current) return null;
        const reached = i <= current;
        // The step we are waiting on now (a delivered order has nothing left to wait for)
        const active = i === current && !cancelled && step.status !== 'delivered';
        const at = reachedAt(step.status);
        // Every step links down to the next one; a cancelled order links to "Cancelled"
        const connector = cancelled || i < TRACKING_STEPS.length - 1;
        return (
          <li key={step.status} className="relative flex gap-4 pb-7 last:pb-0">
            {connector && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-6 bottom-0 left-[0.6875rem] w-px',
                  i < current ? 'bg-ink' : 'bg-line',
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 grid size-6 shrink-0 place-items-center rounded-pill border',
                reached ? 'border-ink bg-ink text-paper' : 'border-line bg-paper',
                active && 'ring-4 ring-sand',
              )}
            >
              {reached && <Check className="size-3.5" strokeWidth={3} />}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className={cn('text-sm font-medium', !reached && 'text-muted')}>
                {step.title}
                {active && <span className="sr-only"> (current step)</span>}
                {!reached && <span className="sr-only"> (not yet)</span>}
              </p>
              {at && <p className="font-mono text-xs text-muted">{formatDateTime(at)}</p>}
              {(active || (step.status === 'delivered' && reached)) && (
                <p className="mt-1 text-sm text-ink-soft">{step.text}</p>
              )}
            </div>
          </li>
        );
      })}
      {cancelled && (
        <li className="relative flex gap-4">
          <span
            aria-hidden="true"
            className="relative z-10 grid size-6 shrink-0 place-items-center rounded-pill bg-error text-paper"
          >
            <X className="size-3.5" strokeWidth={3} />
          </span>
          <div className="pt-0.5">
            <p className="text-sm font-medium text-error">Cancelled</p>
            {cancelledAt && (
              <p className="font-mono text-xs text-muted">{formatDateTime(cancelledAt)}</p>
            )}
            {order.cancelReason && (
              <p className="mt-1 text-sm text-ink-soft">Reason: {order.cancelReason}</p>
            )}
          </div>
        </li>
      )}
    </ol>
  );
}
