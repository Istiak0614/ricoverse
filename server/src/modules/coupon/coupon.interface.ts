// server/src/modules/coupon/coupon.interface.ts
export const COUPON_TYPES = ['percent', 'fixed'] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export interface ICoupon {
  /** What customers type, always UPPERCASE, e.g. WELCOME10 */
  code: string;
  /** Shown at checkout, e.g. "10% off your first order" */
  description: string;
  type: CouponType;
  /** percent: 1–90 · fixed: whole taka */
  value: number;
  /** Item subtotal needed (whole taka) */
  minSubtotal: number;
  /** Cap for percent coupons (whole taka) */
  maxDiscount?: number;
  startsAt?: Date;
  endsAt?: Date;
  /** Total uses across all customers (non-cancelled orders). Empty = unlimited */
  usageLimit?: number;
  /** Uses per customer (non-cancelled orders) */
  perUserLimit: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
