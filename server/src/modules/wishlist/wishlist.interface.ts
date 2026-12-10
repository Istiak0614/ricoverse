// server/src/modules/wishlist/wishlist.interface.ts
import type { Types } from 'mongoose';

export interface IWishlistItem {
  product: Types.ObjectId;
  addedAt: Date;
}

export interface IWishlist {
  user: Types.ObjectId;
  /** Newest first */
  items: IWishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}
