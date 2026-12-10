// server/src/modules/cart/cart.model.ts
// One cart per signed-in user. Guests keep their bag in the browser and it is merged on sign-in.
import { Schema, model } from 'mongoose';
import { MAX_QTY_PER_LINE } from './cart.constant';
import type { ICart, ICartItem } from './cart.interface';

const cartItemSchema = new Schema<ICartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true, uppercase: true, trim: true },
    quantity: { type: Number, required: true, min: 1, max: MAX_QTY_PER_LINE },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export const Cart = model<ICart>('Cart', cartSchema);
