// client/src/types/admin.ts — docs/api-contract.md → Admin (WEB-12)
import type { Order, OrderStatus, PaymentMethod, PaymentStatus, ShippingMethod } from './order';
import type { CategoryRef, Gender, Product, ProductColor } from './product';
import type { ReviewFit } from './review';

export interface AdminStats {
  days: number;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  cancelled: number;
  daily: { date: string; revenue: number; orders: number }[];
  bestSellers: { productId: string; title: string; quantity: number; revenue: number }[];
  newCustomers: number;
  pipeline: { pending: number; processing: number; shipped: number };
  lowStock: {
    productId: string;
    title: string;
    slug: string;
    image: string | null;
    sku: string;
    size: string;
    color: string;
    stock: number;
  }[];
  refundsNeeded: number;
}

export interface AdminOrderRow {
  _id: string;
  orderNumber: string;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
  customer: { fullName: string; phone: string; district: string };
  itemCount: number;
  coupon?: { code: string; discount: number };
  createdAt: string;
}

export interface PaymentAttempt {
  _id: string;
  tranId: string;
  status: 'initiated' | 'paid' | 'failed' | 'cancelled' | 'expired';
  amount: number;
  failureReason?: string;
  cardType?: string;
  bankTranId?: string;
  needsReview: boolean;
  paidAt?: string;
  createdAt: string;
}

export interface AdminOrder extends Order {
  user: { _id: string; name?: string; email?: string; phone?: string; createdAt: string } | null;
  adminLog?: {
    action: string;
    note?: string;
    by: { name?: string; email?: string } | null;
    at: string;
  }[];
  payments: PaymentAttempt[];
}

export interface RefundToDo {
  _id: string;
  orderNumber: string;
  tranId: string;
  amount: number;
  bankTranId?: string;
  cardType?: string;
  paidAt?: string;
}

export interface AdminProductRow {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  price: number;
  discountPrice?: number | null;
  finalPrice: number;
  totalStock: number;
  soldCount: number;
  isActive: boolean;
  /** Deleted but kept because orders include it (CR-3) */
  isArchived?: boolean;
  isFeatured: boolean;
  category: CategoryRef | null;
  lowStockVariants: number;
  updatedAt: string;
}

/** Full product for the editor (hidden ones too) */
export type AdminProduct = Product & { isActive: boolean; isArchived?: boolean };

/** GET /products/:id/delete-check (CR-3) */
export interface DeleteCheck {
  orderCount: number;
  willArchive: boolean;
  isArchived: boolean;
}

/** Body of POST /products and PATCH /products/:id */
export interface ProductInput {
  title: string;
  description: string;
  price: number;
  discountPrice: number | null;
  category: string;
  gender: Gender;
  material?: string;
  tags: string[];
  images: string[];
  colors: ProductColor[];
  variants: { sku?: string; size: string; color: string; stock: number }[];
  isFeatured: boolean;
  isActive: boolean;
}

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parent: CategoryRef | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface CategoryInput {
  name: string;
  description?: string;
  parent: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminCoupon {
  _id: string;
  code: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
  startsAt?: string;
  endsAt?: string;
  usageLimit?: number;
  perUserLimit: number;
  isActive: boolean;
  usedCount: number;
}

export type CouponInput = Omit<AdminCoupon, '_id' | 'usedCount'>;

export interface AdminUserRow {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  role: 'customer' | 'admin';
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

export interface AdminReview {
  _id: string;
  rating: number;
  title?: string;
  body: string;
  fit?: ReviewFit;
  authorName: string;
  isHidden: boolean;
  createdAt: string;
  product: { _id: string; title: string; slug: string } | null;
}
