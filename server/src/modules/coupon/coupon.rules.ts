// server/src/modules/coupon/coupon.rules.ts
// Pure rules (no database) — unit-tested in coupon.rules.test.ts.
// The discount applies to the ITEM SUBTOTAL only (never to delivery).
import { formatTaka } from '../../utils/money';
import type { ICoupon } from './coupon.interface';

export type CouponCheck = { ok: true; discount: number } | { ok: false; reason: string };

type CouponRules = Pick<
  ICoupon,
  'type' | 'value' | 'minSubtotal' | 'maxDiscount' | 'startsAt' | 'endsAt' | 'isActive'
>;

export const computeDiscount = (
  coupon: CouponRules,
  subtotal: number,
  now = new Date(),
): CouponCheck => {
  if (!coupon.isActive) return { ok: false, reason: 'This code is no longer active.' };
  if (coupon.startsAt && now < coupon.startsAt)
    return { ok: false, reason: 'This code is not active yet.' };
  if (coupon.endsAt && now > coupon.endsAt) return { ok: false, reason: 'This code has expired.' };
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      reason: `Add ${formatTaka(coupon.minSubtotal - subtotal)} more to use this code (minimum ${formatTaka(coupon.minSubtotal)}).`,
    };
  }
  const raw =
    coupon.type === 'percent'
      ? Math.floor((subtotal * coupon.value) / 100) // whole taka, rounded down
      : coupon.value;
  const capped =
    coupon.type === 'percent' && coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  return { ok: true, discount: Math.min(capped, subtotal) };
};

/** " welcome10 " → "WELCOME10" */
export const normalizeCode = (code: string) => code.trim().toUpperCase();
