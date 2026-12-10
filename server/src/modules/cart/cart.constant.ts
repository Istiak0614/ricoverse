// server/src/modules/cart/cart.constant.ts
/** Most of one size/colour a customer can have in the bag */
export const MAX_QTY_PER_LINE = 10;
/** Most different lines in one bag */
export const MAX_CART_LINES = 50;

/**
 * ok           – can be bought as is
 * reduced      – fewer left than in the bag; quantity shown is what's available
 * out_of_stock – this size/colour has sold out
 * unavailable  – the product was removed or the size/colour no longer exists
 * Only "ok" and "reduced" lines count towards itemCount and subtotal.
 */
export const CART_LINE_STATUS = ['ok', 'reduced', 'out_of_stock', 'unavailable'] as const;
export type CartLineStatus = (typeof CART_LINE_STATUS)[number];
