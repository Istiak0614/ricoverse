// server/src/modules/order/order.interface.ts
import type { Types } from 'mongoose';
import type { ShippingZone } from '../../constants/bdDistricts';
import type { AddressLabel } from '../user/user.constant';
import type { OrderStatus, PaymentMethod, PaymentStatus, ShippingMethod } from './order.constant';

/** A copy of the product as it was bought — later price or title changes don't affect the order */
export interface IOrderItem {
  product: Types.ObjectId;
  sku: string;
  title: string;
  slug: string;
  image: string | null;
  category: string;
  size: string;
  color: string;
  /** Price paid per piece */
  unitPrice: number;
  /** Regular price at the time (for showing the saving) */
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface IShippingAddress {
  label: AddressLabel;
  fullName: string;
  phone: string;
  district: string;
  area: string;
  addressLine: string;
}

export interface IStatusChange {
  status: OrderStatus;
  note?: string;
  at: Date;
}

export interface IOrder {
  /** Short code customers can read out on the phone, e.g. RV-261210-K7QF */
  orderNumber: string;
  user: Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  shippingZone: ShippingZone;
  shippingMethod: ShippingMethod;
  /** All whole taka */
  subtotal: number;
  shippingFee: number;
  discount: number;
  /** Promo code used (WEB-11); `discount` above is what it took off */
  coupon?: { code: string; discount: number };
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  /** Oldest first */
  statusHistory: IStatusChange[];
  note?: string;
  /** Sent by the checkout page; the same id twice = the same order (double-click safe) */
  checkoutId: string;
  cancelReason?: string;
  /** Back-office actions, newest last (WEB-12). Not shown to customers. */
  adminLog?: { action: string; note?: string; by: Types.ObjectId; at: Date }[];
  createdAt: Date;
  updatedAt: Date;
}
