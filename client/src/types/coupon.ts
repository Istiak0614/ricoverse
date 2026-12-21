// client/src/types/coupon.ts — docs/api-contract.md → Coupons (WEB-11)
/** POST /coupons/apply */
export interface AppliedCoupon {
  code: string;
  description: string;
  /** Whole taka off the item subtotal */
  discount: number;
  subtotal: number;
}
