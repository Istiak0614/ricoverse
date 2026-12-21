// server/src/modules/coupon/coupon.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';
import { COUPON_TYPES } from './coupon.interface';

export const couponCode = z
  .string({ error: 'Enter a code' })
  .trim()
  .min(1, 'Enter a code')
  .max(30, 'That code is too long')
  .transform((v) => v.toUpperCase());

const couponFields = z.object({
  code: couponCode.refine((v) => /^[A-Z0-9_-]{3,30}$/.test(v), 'Use 3–30 letters, numbers, - or _'),
  description: z.string().trim().min(3).max(120),
  type: z.enum(COUPON_TYPES),
  value: z.number().int().min(1),
  minSubtotal: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().min(1).optional(),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  usageLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
});

const checkPercent = (b: { type?: string; value?: number }) =>
  b.type !== 'percent' || (b.value ?? 0) <= 90;

export const CouponValidation = {
  apply: z.object({ body: z.object({ code: couponCode }) }),
  create: z.object({
    body: couponFields.refine(checkPercent, {
      message: 'A percent coupon can be at most 90%',
      path: ['value'],
    }),
  }),
  update: z.object({
    params: z.object({ couponId: objectId('coupon id') }),
    body: couponFields
      .partial()
      .refine(checkPercent, { message: 'A percent coupon can be at most 90%', path: ['value'] }),
  }),
  couponParam: z.object({ params: z.object({ couponId: objectId('coupon id') }) }),
};
