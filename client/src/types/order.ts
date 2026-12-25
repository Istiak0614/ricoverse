// client/src/types/order.ts
// Mirrors docs/api-contract.md → Orders (WEB-7)
import type { AddressInput } from './address';

export type ShippingZone = 'inside_dhaka' | 'outside_dhaka';
export type ShippingMethod = 'standard' | 'express';
export type PaymentMethod = 'cod' | 'sslcommerz';
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';

type PerZone<T> = Partial<Record<ShippingZone, T>>;

export interface ShippingMethodOption {
  id: ShippingMethod;
  label: string;
  /** Missing zone = not offered there */
  fee: PerZone<number>;
  eta: PerZone<string>;
  /** Free from this subtotal (per zone) */
  freeFrom?: PerZone<number>;
}

export interface PaymentMethodOption {
  id: PaymentMethod;
  label: string;
  description: string;
  enabled: boolean;
}

export interface CheckoutOptions {
  shippingMethods: ShippingMethodOption[];
  paymentMethods: PaymentMethodOption[];
  /** Online payments must be completed within this many minutes (WEB-8) */
  paymentTimeoutMinutes?: number;
}

/** Where the customer lands after SSLCommerz: /checkout/payment/:orderNumber?status=… */
export type PaymentOutcome = 'paid' | 'failed' | 'cancelled' | 'pending';

export interface OrderItem {
  product: string;
  sku: string;
  title: string;
  slug: string;
  image: string | null;
  category: string;
  size: string;
  color: string;
  unitPrice: number;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface StatusChange {
  status: OrderStatus;
  note?: string;
  at: string;
}

export interface Order {
  _id: string;
  /** e.g. RV-261210-K7QF */
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: Omit<AddressInput, 'isDefault'>;
  shippingZone: ShippingZone;
  shippingMethod: ShippingMethod;
  subtotal: number;
  shippingFee: number;
  discount: number;
  /** Promo code used (WEB-11) */
  coupon?: { code: string; discount: number };
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  /** Oldest first */
  statusHistory: StatusChange[];
  note?: string;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

/** One row of GET /orders/my */
export interface OrderListItem extends Pick<
  Order,
  '_id' | 'orderNumber' | 'total' | 'orderStatus' | 'paymentStatus' | 'paymentMethod' | 'createdAt'
> {
  itemCount: number;
  preview: { title: string; image: string | null; category: string; productId: string }[];
}

/** Answer of POST /orders — for online payment it also says where to send the browser */
export interface PlacedOrder extends Order {
  /** SSLCommerz payment page */
  gatewayUrl?: string;
  /** The order was placed but the gateway couldn't be reached */
  paymentError?: string;
}

/** Body of POST /orders */
export interface PlaceOrderRequest {
  checkoutId: string;
  addressId?: string;
  address?: AddressInput;
  saveAddress?: boolean;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  note?: string;
  /** Promo code applied at checkout (WEB-11) */
  couponCode?: string;
  expectedTotal: number;
}

/** POST /orders/track (CR-3) — no address or customer details, only what's needed to follow it */
export interface TrackedOrder extends Pick<
  Order,
  | 'orderNumber'
  | 'createdAt'
  | 'orderStatus'
  | 'paymentMethod'
  | 'paymentStatus'
  | 'shippingMethod'
  | 'shippingZone'
  | 'statusHistory'
  | 'subtotal'
  | 'shippingFee'
  | 'discount'
  | 'total'
  | 'coupon'
  | 'cancelReason'
> {
  items: OrderItem[];
  firstName: string;
  district: string;
}
