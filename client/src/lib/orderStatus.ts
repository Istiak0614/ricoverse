// client/src/lib/orderStatus.ts
// Words and colours for order and payment states, used by badges and the tracking timeline.
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types/order';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Order placed',
  processing: 'Being prepared',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_TONE: Record<
  OrderStatus,
  'cream' | 'bronze' | 'ink' | 'success' | 'sale'
> = {
  pending: 'cream',
  processing: 'bronze',
  shipped: 'ink',
  delivered: 'success',
  cancelled: 'sale',
};

/** Steps of the tracking timeline, in order */
export const TRACKING_STEPS: {
  status: Exclude<OrderStatus, 'cancelled'>;
  title: string;
  text: string;
}[] = [
  {
    status: 'pending',
    title: 'Order placed',
    text: 'We have your order and will confirm it shortly.',
  },
  {
    status: 'processing',
    title: 'Being prepared',
    text: 'Your pieces are being checked and packed.',
  },
  {
    status: 'shipped',
    title: 'On the way',
    text: 'Handed to the courier. They will call before delivery.',
  },
  { status: 'delivered', title: 'Delivered', text: 'Enjoy your RICOVERSE pieces.' },
];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Pay on delivery',
  pending: 'Awaiting payment',
  paid: 'Paid',
  failed: 'Payment not completed',
  refunded: 'Refunded',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'Cash on delivery',
  sslcommerz: 'Online payment (SSLCommerz)',
};

/** An online order that still needs paying: show "Pay now" / "Pay cash on delivery instead" */
export const needsOnlinePayment = (o: {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
}) =>
  o.paymentMethod === 'sslcommerz' &&
  o.orderStatus === 'pending' &&
  (o.paymentStatus === 'pending' || o.paymentStatus === 'failed');

/** Minutes left to pay an online order (rough: counted from the last change to the order) */
export const paymentMinutesLeft = (updatedAt: string, timeoutMinutes: number, now = Date.now()) =>
  Math.max(0, Math.ceil(timeoutMinutes - (now - new Date(updatedAt).getTime()) / 60_000));

/** Customers can cancel while the order is still "Order placed" and unpaid */
export const canCustomerCancel = (o: { orderStatus: OrderStatus; paymentStatus: PaymentStatus }) =>
  o.orderStatus === 'pending' && o.paymentStatus !== 'paid';
