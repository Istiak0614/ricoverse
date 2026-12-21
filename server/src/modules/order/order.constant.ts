// server/src/modules/order/order.constant.ts
// Shipping, payment and status rules in one place. The checkout page reads these
// through GET /orders/checkout-options, so changing a fee here changes it everywhere.
import { config } from '../../config';
import type { ShippingZone } from '../../constants/bdDistricts';

export const ORDER_STATUSES = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * unpaid   – cash on delivery, not collected yet
 * pending  – online payment started, waiting for the gateway (WEB-8)
 * paid / failed / refunded
 */
export const PAYMENT_STATUSES = ['unpaid', 'pending', 'paid', 'failed', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ['cod', 'sslcommerz'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SHIPPING_METHODS = ['standard', 'express'] as const;
export type ShippingMethod = (typeof SHIPPING_METHODS)[number];

interface ShippingRule {
  label: string;
  /** Fee per zone in whole taka. A missing zone = not offered there. */
  fee: Partial<Record<ShippingZone, number>>;
  /** Delivery time shown to the customer */
  eta: Partial<Record<ShippingZone, string>>;
  /** Free when the subtotal reaches this amount (per zone) */
  freeFrom?: Partial<Record<ShippingZone, number>>;
}

export const SHIPPING_RULES: Record<ShippingMethod, ShippingRule> = {
  standard: {
    label: 'Standard delivery',
    fee: { inside_dhaka: 70, outside_dhaka: 130 },
    eta: { inside_dhaka: '1–2 days', outside_dhaka: '3–5 days' },
    // Matches "Free delivery inside Dhaka over ৳3,000" on the product page and home page
    freeFrom: { inside_dhaka: 3000 },
  },
  express: {
    label: 'Express delivery',
    fee: { inside_dhaka: 150 },
    eta: { inside_dhaka: 'Same or next day' },
  },
};

export const PAYMENT_RULES: Record<PaymentMethod, { label: string; description: string }> = {
  cod: { label: 'Cash on delivery', description: 'Pay in cash when your parcel arrives.' },
  sslcommerz: {
    label: 'Pay online',
    description: 'bKash, Nagad, Rocket or card, securely through SSLCommerz.',
  },
};

/** Cash on delivery is always on. Online payment needs SSLCommerz credentials in .env (WEB-8). */
export const isPaymentMethodEnabled = (method: PaymentMethod) =>
  method === 'cod' || (method === 'sslcommerz' && config.sslcommerz.isConfigured);

/** Who can cancel: customers only while the order is still pending and not paid */
export const CUSTOMER_CANCELLABLE: OrderStatus[] = ['pending'];

export const MAX_ORDER_NOTE = 300;
