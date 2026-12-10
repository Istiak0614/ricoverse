// server/src/modules/wishlist/wishlist.model.ts
import { Schema, model } from 'mongoose';
import type { IWishlist, IWishlistItem } from './wishlist.interface';

/** Most saved pieces per customer */
export const MAX_WISHLIST_ITEMS = 200;

const wishlistItemSchema = new Schema<IWishlistItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const wishlistSchema = new Schema<IWishlist>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export const Wishlist = model<IWishlist>('Wishlist', wishlistSchema);
