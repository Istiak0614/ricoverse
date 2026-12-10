// server/src/modules/cart/cart.interface.ts
import type { Types } from 'mongoose';
import type { CartLineStatus } from './cart.constant';

/** What is stored: just which variant and how many. Prices are always read fresh from Product. */
export interface ICartItem {
  product: Types.ObjectId;
  sku: string;
  quantity: number;
  addedAt: Date;
}

export interface ICart {
  user: Types.ObjectId;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

/** One line as sent to the client (see docs/api-contract.md → Cart) */
export interface CartLine {
  productId: string;
  sku: string;
  title: string;
  slug: string;
  image: string | null;
  category: string;
  size: string;
  color: string;
  colorHex: string | null;
  /** Price per piece now (sale price if on sale) */
  unitPrice: number;
  /** Regular price, to show a strike-through when on sale */
  price: number;
  quantity: number;
  /** What the customer asked for, when status is "reduced" */
  requestedQuantity: number;
  /** Pieces left in this size/colour */
  stock: number;
  /** Highest quantity the customer can pick (stock, max 10) */
  maxQuantity: number;
  lineTotal: number;
  status: CartLineStatus;
}

export interface CartView {
  items: CartLine[];
  /** Pieces that can be bought (ok + reduced lines) */
  itemCount: number;
  /** Whole taka, before delivery and discounts */
  subtotal: number;
  /** true when any line is reduced, sold out or unavailable */
  hasIssues: boolean;
}

/** Item sent by the client (guest cart merge / quote) */
export interface CartItemInput {
  productId: string;
  sku: string;
  quantity: number;
}
