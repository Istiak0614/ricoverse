// server/src/modules/order/order.model.ts
import { Schema, model } from 'mongoose';
import { ADDRESS_LABELS } from '../user/user.constant';
import {
  MAX_ORDER_NOTE,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SHIPPING_METHODS,
} from './order.constant';
import type { IOrder, IOrderItem, IShippingAddress, IStatusChange } from './order.interface';

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, default: null },
    category: { type: String, default: '' },
    size: { type: String, required: true },
    color: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    label: { type: String, enum: ADDRESS_LABELS, default: 'Home' },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    district: { type: String, required: true },
    area: { type: String, required: true },
    addressLine: { type: String, required: true },
  },
  { _id: false },
);

const statusChangeSchema = new Schema<IStatusChange>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: {
      type: [orderItemSchema],
      validate: [(v: unknown[]) => v.length > 0, 'An order needs at least one item'],
    },
    shippingAddress: { type: shippingAddressSchema, required: true },
    shippingZone: { type: String, enum: ['inside_dhaka', 'outside_dhaka'], required: true },
    shippingMethod: { type: String, enum: SHIPPING_METHODS, required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    coupon: {
      type: new Schema(
        { code: { type: String, required: true }, discount: { type: Number, required: true } },
        { _id: false },
      ),
      default: undefined,
    },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, required: true },
    orderStatus: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    statusHistory: { type: [statusChangeSchema], default: [] },
    note: { type: String, trim: true, maxlength: MAX_ORDER_NOTE },
    checkoutId: { type: String, required: true, unique: true },
    cancelReason: { type: String },
    adminLog: {
      type: [
        new Schema(
          {
            action: { type: String, required: true },
            note: { type: String, maxlength: 300 },
            by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            at: { type: Date, default: Date.now },
          },
          { _id: false },
        ),
      ],
      default: undefined,
      select: false,
    },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 }); // admin list (WEB-12)
orderSchema.index({ 'coupon.code': 1, user: 1 }); // coupon usage limits (WEB-11)
orderSchema.index({ 'items.product': 1 }); // "has this product been ordered?" (CR-3 delete)

export const Order = model<IOrder>('Order', orderSchema);
