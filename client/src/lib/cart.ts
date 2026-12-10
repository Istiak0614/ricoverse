// client/src/lib/cart.ts
// Same limits as server/src/modules/cart/cart.constant.ts
import { isBuyable, type Cart, type CartLine } from '@/types/cart';

export const MAX_QTY_PER_LINE = 10;

export const EMPTY_CART: Cart = { items: [], itemCount: 0, subtotal: 0, hasIssues: false };

/** Recalculate totals after changing lines locally (optimistic updates) */
export const withTotals = (items: CartLine[]): Cart => {
  const buyable = items.filter(isBuyable);
  return {
    items,
    itemCount: buyable.reduce((sum, l) => sum + l.quantity, 0),
    subtotal: buyable.reduce((sum, l) => sum + l.lineTotal, 0),
    hasIssues: items.some((l) => l.status !== 'ok'),
  };
};

/** The line with a new quantity, as the server would price it */
export const withQuantity = (line: CartLine, quantity: number): CartLine => ({
  ...line,
  quantity,
  requestedQuantity: quantity,
  status: line.status === 'reduced' && quantity <= line.maxQuantity ? 'ok' : line.status,
  lineTotal: isBuyable(line) ? line.unitPrice * quantity : 0,
});
