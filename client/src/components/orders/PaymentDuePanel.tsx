// client/src/components/orders/PaymentDuePanel.tsx
// "This order still needs paying": Pay now · Pay cash on delivery instead.
// Used on the payment result page and on the order page (WEB-8).
import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/formatPrice';
import type { Order } from '@/types/order';

export interface PaymentDuePanelProps {
  order: Pick<Order, 'orderNumber' | 'total'>;
  /** Minutes before the order is cancelled automatically */
  minutesLeft: number;
  onPayNow: () => void;
  onSwitchToCod: () => void;
  isPaying?: boolean;
  isSwitching?: boolean;
  /** e.g. "We could not reach the payment gateway" */
  error?: string | null;
  /** Heading and text above the buttons */
  title?: string;
  description?: string;
}

export function PaymentDuePanel({
  order,
  minutesLeft,
  onPayNow,
  onSwitchToCod,
  isPaying,
  isSwitching,
  error,
  title = 'Payment needed',
  description,
}: PaymentDuePanelProps) {
  const busy = isPaying || isSwitching;
  return (
    <section
      aria-labelledby="payment-due-heading"
      className="border border-bronze/50 bg-cream p-6 sm:p-8"
    >
      <h2 id="payment-due-heading" className="text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        {description ??
          `Order ${order.orderNumber} is waiting for your payment of ${formatPrice(order.total)}.`}
      </p>
      {minutesLeft > 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-bronze-dark">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          We're holding your pieces for about {minutesLeft} more{' '}
          {minutesLeft === 1 ? 'minute' : 'minutes'}.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-error">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onPayNow} isLoading={isPaying} disabled={busy}>
          {isPaying ? 'Taking you to SSLCommerz' : `Pay ${formatPrice(order.total)} now`}
        </Button>
        <Button variant="outline" onClick={onSwitchToCod} isLoading={isSwitching} disabled={busy}>
          Pay cash on delivery instead
        </Button>
      </div>
    </section>
  );
}
