// client/src/lib/admin.ts
// Same order moves as server/src/modules/admin/admin.rules.ts (the server checks again).
import type { OrderStatus } from '@/types/order';

export const NEXT_STEPS: Record<
  OrderStatus,
  { status: Exclude<OrderStatus, 'pending'>; label: string }[]
> = {
  pending: [{ status: 'processing', label: 'Start preparing' }],
  processing: [{ status: 'shipped', label: 'Mark as shipped' }],
  shipped: [{ status: 'delivered', label: 'Mark as delivered' }],
  delivered: [],
  cancelled: [],
};

export const CAN_CANCEL: OrderStatus[] = ['pending', 'processing'];

export const LOW_STOCK = 3;

/** Size order for the stock grid: XS, S, M… then numbers, then anything else */
const LETTERS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
export const sortSizes = (sizes: string[]) =>
  [...sizes].sort((a, b) => {
    const rank = (s: string) => {
      const i = LETTERS.indexOf(s.toUpperCase());
      if (i >= 0) return [0, i] as const;
      const n = Number(s);
      return Number.isFinite(n) ? ([1, n] as const) : ([2, 0] as const);
    };
    const [ga, va] = rank(a);
    const [gb, vb] = rank(b);
    return ga - gb || va - vb || a.localeCompare(b);
  });
