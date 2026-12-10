// client/src/types/cart.ts
// Mirrors the Cart API in docs/api-contract.md (WEB-6).

/**
 * ok           – can be bought as is
 * reduced      – fewer left than asked for; `quantity` is what's available
 * out_of_stock – this size/colour has sold out
 * unavailable  – the product was removed or the size/colour no longer exists
 */
export type CartLineStatus = 'ok' | 'reduced' | 'out_of_stock' | 'unavailable';

export interface CartLine {
  productId: string;
  sku: string;
  title: string;
  slug: string;
  image: string | null;
  /** Category name, used for the placeholder picture */
  category: string;
  size: string;
  color: string;
  colorHex: string | null;
  /** Price per piece now (sale price if on sale), whole taka */
  unitPrice: number;
  /** Regular price — shown struck through when on sale */
  price: number;
  quantity: number;
  requestedQuantity: number;
  stock: number;
  /** Highest quantity that can be picked (stock, max 10) */
  maxQuantity: number;
  lineTotal: number;
  status: CartLineStatus;
}

export interface Cart {
  items: CartLine[];
  /** Pieces that can be bought */
  itemCount: number;
  /** Whole taka, before delivery and discounts */
  subtotal: number;
  hasIssues: boolean;
}

/** Identifies one line: SKUs are only unique within a product */
export interface CartLineKey {
  productId: string;
  sku: string;
}

export const lineKey = ({ productId, sku }: CartLineKey) => `${productId}:${sku}`;

export const isBuyable = (line: Pick<CartLine, 'status'>) =>
  line.status === 'ok' || line.status === 'reduced';
