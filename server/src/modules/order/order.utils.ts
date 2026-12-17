// server/src/modules/order/order.utils.ts
import { randomInt } from 'node:crypto';
import type { ShippingZone } from '../../constants/bdDistricts';
import { SHIPPING_RULES, SHIPPING_METHODS, type ShippingMethod } from './order.constant';

// No 0/O, 1/I — easy to read out on the phone
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** RV-YYMMDD-XXXX in Bangladesh time, e.g. RV-261210-K7QF */
export const generateOrderNumber = (date = new Date()) => {
  const dhaka = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const ymd = dhaka.toISOString().slice(2, 10).replace(/-/g, '');
  const code = Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `RV-${ymd}-${code}`;
};

export interface ShippingQuote {
  method: ShippingMethod;
  label: string;
  /** null = not offered in this zone */
  fee: number | null;
  /** Regular fee before "free over X" */
  regularFee: number | null;
  eta: string | null;
  /** Amount at which this method becomes free in this zone (if any) */
  freeFrom: number | null;
}

/** What each delivery method costs for this zone and subtotal */
export const quoteShipping = (zone: ShippingZone, subtotal: number): ShippingQuote[] =>
  SHIPPING_METHODS.map((method) => {
    const rule = SHIPPING_RULES[method];
    const regularFee = rule.fee[zone] ?? null;
    const freeFrom = rule.freeFrom?.[zone] ?? null;
    const fee =
      regularFee === null ? null : freeFrom !== null && subtotal >= freeFrom ? 0 : regularFee;
    return { method, label: rule.label, fee, regularFee, eta: rule.eta[zone] ?? null, freeFrom };
  });
