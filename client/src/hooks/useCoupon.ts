// client/src/hooks/useCoupon.ts — promo code at checkout (WEB-11)
import { useMutation } from '@tanstack/react-query';
import { couponApi } from '@/api/account.api';

/** Checks a code against the saved bag; errors carry a friendly reason (COUPON_INVALID) */
export const useApplyCoupon = () =>
  useMutation({ mutationFn: (code: string) => couponApi.apply(code) });
