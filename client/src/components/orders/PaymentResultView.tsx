// client/src/components/orders/PaymentResultView.tsx
// After SSLCommerz, when the order is NOT paid (yet): confirming · didn't go through · expired.
// (A paid order shows OrderSuccessView instead.)
import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';
import { needsOnlinePayment } from '@/lib/orderStatus';
import type { Order, PaymentOutcome } from '@/types/order';
import { PaymentDuePanel, type PaymentDuePanelProps } from './PaymentDuePanel';

interface PaymentResultViewProps extends Omit<
  PaymentDuePanelProps,
  'order' | 'title' | 'description'
> {
  order: Order;
  outcome: Exclude<PaymentOutcome, 'paid'>;
  /** Still confirming after a while → offer to check the order page */
  slow?: boolean;
}

const COPY = {
  failed: {
    title: "Your payment didn't go through",
    text: 'No money was taken. You can try again, or pay in cash when your parcel arrives.',
  },
  cancelled: {
    title: 'Payment cancelled',
    text: 'You left the payment page before paying. Your order is saved — finish paying or switch to cash on delivery.',
  },
} as const;

const linkButton =
  'inline-flex h-12 items-center justify-center px-8 font-mono text-sm tracking-[0.12em] uppercase transition-colors';

export function PaymentResultView({ order, outcome, slow, ...panel }: PaymentResultViewProps) {
  return (
    <div className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-2xl">
        {outcome === 'pending' && order.paymentStatus !== 'failed' ? (
          <div className="text-center" role="status">
            <LoaderCircle
              className="mx-auto size-10 animate-spin stroke-[1.25] text-bronze motion-reduce:animate-none"
              aria-hidden="true"
            />
            <h1 className="mt-6 text-4xl">Confirming your payment</h1>
            <p className="mt-3 text-ink-soft">
              We're checking with SSLCommerz. This usually takes a few seconds — please don't pay
              again.
            </p>
            {slow && (
              <p className="mt-6 text-sm text-ink-soft">
                Taking longer than usual.{' '}
                <Link
                  to={`/account/orders/${order.orderNumber}`}
                  className="text-ink underline underline-offset-4"
                >
                  Check your order
                </Link>{' '}
                in a minute — it updates as soon as the payment is confirmed.
              </p>
            )}
          </div>
        ) : order.orderStatus === 'cancelled' ? (
          <div className="text-center">
            <h1 className="text-4xl">This order was cancelled</h1>
            <p className="mt-3 text-ink-soft">
              {order.cancelReason === 'Payment not completed in time'
                ? 'The payment was not completed in time, so we released the pieces.'
                : (order.cancelReason ?? 'The order is no longer active.')}{' '}
              If money was taken, it will be refunded — contact us with order{' '}
              <span className="font-mono">{order.orderNumber}</span>.
            </p>
            <Link
              to="/shop"
              className={`${linkButton} mt-8 bg-ink text-paper hover:bg-bronze-dark`}
            >
              Continue shopping
            </Link>
          </div>
        ) : needsOnlinePayment(order) ? (
          <PaymentDuePanel
            order={order}
            title={COPY[outcome === 'cancelled' ? 'cancelled' : 'failed'].title}
            description={COPY[outcome === 'cancelled' ? 'cancelled' : 'failed'].text}
            {...panel}
          />
        ) : (
          // e.g. switched to cash on delivery in another tab
          <div className="text-center">
            <h1 className="text-4xl">Your order is placed</h1>
            <p className="mt-3 text-ink-soft">
              Order {order.orderNumber} will be paid on delivery.
            </p>
          </div>
        )}

        <p className="mt-8 text-center text-sm">
          <Link
            to={`/account/orders/${order.orderNumber}`}
            className="text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            View order {order.orderNumber}
          </Link>
        </p>
      </div>
    </div>
  );
}
