// server/src/modules/product/product.interface.ts
// Matches client/src/types/product.ts (proposed by Frontend in WEB-2).
import type { Types } from 'mongoose';
import type { Gender } from './product.constant';

export interface IProductColor {
  name: string;
  hex: string;
}

export interface IProductVariant {
  sku: string;
  size: string;
  color: string; // must match one of colors[].name
  stock: number;
}

export interface IProduct {
  title: string;
  slug: string;
  description: string;
  /** Whole taka */
  price: number;
  /** Sale price in whole taka (must be lower than price) */
  discountPrice?: number | null;
  /** discountPrice ?? price — kept in sync automatically, used for price filters and sorting */
  finalPrice: number;
  category: Types.ObjectId;
  gender: Gender;
  material?: string;
  tags: string[];
  images: string[];
  colors: IProductColor[];
  variants: IProductVariant[];
  /** Sum of all variant stock — kept in sync automatically */
  totalStock: number;
  ratingAvg: number;
  ratingCount: number;
  /** Increased when an order is placed (WEB-7) — drives "popular" sorting */
  soldCount: number;
  /** Goes up on every stock change. Orders only change stock if it hasn't moved (see product.stock.ts) */
  stockVersion: number;
  isFeatured: boolean;
  /** false = hidden from the shop */
  isActive: boolean;
  /**
   * Deleted by an admin but kept because orders point at it (CR-3). Always hidden from the shop
   * and left out of the admin list unless "Archived" is picked. Can be restored.
   */
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}
