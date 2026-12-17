// client/src/lib/shipping.ts
// Same fee rules as server/src/modules/order/order.utils.ts → quoteShipping.
// The rules themselves come from GET /orders/checkout-options, so fees are never hard-coded here.
import type { ShippingMethod, ShippingMethodOption, ShippingZone } from '@/types/order';

export interface ShippingQuote {
  id: ShippingMethod;
  label: string;
  /** null = not offered in this zone */
  fee: number | null;
  regularFee: number | null;
  eta: string | null;
  /** Subtotal at which it becomes free in this zone */
  freeFrom: number | null;
}

export const quoteShipping = (
  methods: ShippingMethodOption[],
  zone: ShippingZone,
  subtotal: number,
): ShippingQuote[] =>
  methods.map((m) => {
    const regularFee = m.fee[zone] ?? null;
    const freeFrom = m.freeFrom?.[zone] ?? null;
    const fee =
      regularFee === null ? null : freeFrom !== null && subtotal >= freeFrom ? 0 : regularFee;
    return { id: m.id, label: m.label, fee, regularFee, eta: m.eta[zone] ?? null, freeFrom };
  });
