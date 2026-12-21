// client/src/components/orders/OrderTotals.tsx
import { formatPrice } from '@/lib/formatPrice';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '@/lib/orderStatus';
import type { Order } from '@/types/order';

type TotalsOrder = Pick<
  Order,
  | 'subtotal'
  | 'shippingFee'
  | 'discount'
  | 'coupon'
  | 'total'
  | 'paymentMethod'
  | 'paymentStatus'
  | 'orderStatus'
>;

export function OrderTotals({ order }: { order: TotalsOrder }) {
  const codDue =
    order.paymentMethod === 'cod' &&
    order.paymentStatus === 'unpaid' &&
    order.orderStatus !== 'cancelled' &&
    order.orderStatus !== 'delivered';
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-ink-soft">Subtotal</dt>
        <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-ink-soft">Delivery</dt>
        <dd className="font-mono">
          {order.shippingFee === 0 ? (
            <span className="text-success">Free</span>
          ) : (
            formatPrice(order.shippingFee)
          )}
        </dd>
      </div>
      {order.discount > 0 && (
        <div className="flex justify-between text-success">
          <dt>
            Discount{order.coupon && <span className="font-mono"> ({order.coupon.code})</span>}
          </dt>
          <dd className="font-mono">−{formatPrice(order.discount)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <dt className="font-medium">Total</dt>
        <dd className="font-mono text-lg">{formatPrice(order.total)}</dd>
      </div>
      <div className="flex justify-between pt-1 text-xs">
        <dt className="text-ink-soft">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dt>
        <dd className={codDue ? 'text-bronze-dark' : 'text-ink-soft'}>
          {codDue
            ? `Pay ${formatPrice(order.total)} on delivery`
            : PAYMENT_STATUS_LABEL[order.paymentStatus]}
        </dd>
      </div>
    </dl>
  );
}
