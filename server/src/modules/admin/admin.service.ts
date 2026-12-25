// server/src/modules/admin/admin.service.ts
// Back-office data (WEB-12). Every route using this is admin-only (see admin.routes.ts).
import type { QueryFilter } from 'mongoose';
import { AppError } from '../../utils/AppError';
import { withLock } from '../../utils/lock';
import { normalizeBdPhone } from '../../utils/phone';
import { Category } from '../category/category.model';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../order/order.constant';
import type { IOrder } from '../order/order.interface';
import { Order } from '../order/order.model';
import { OrderService } from '../order/order.service';
import { Payment } from '../payment/payment.model';
import type { IProduct } from '../product/product.interface';
import { Product } from '../product/product.model';
import { Review } from '../review/review.model';
import { ReviewService } from '../review/review.service';
import { User } from '../user/user.model';
import { canMoveTo, LOW_STOCK, rangeStart, summarizeOrders } from './admin.rules';
import type { BULK_PRODUCT_ACTIONS } from './admin.validation';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const meta = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPage: Math.ceil(total / limit),
});

// ─── Dashboard ────────────────────────────────────────────────

const getStats = async (days: number) => {
  const since = rangeStart(days);
  const [orders, newCustomers, pipeline, lowStockProducts, refundsNeeded] = await Promise.all([
    Order.find({ createdAt: { $gte: since } })
      .select(
        'total orderStatus createdAt items.product items.title items.quantity items.lineTotal',
      )
      .lean(),
    User.countDocuments({ role: 'customer', createdAt: { $gte: since } }),
    Promise.all(
      (['pending', 'processing', 'shipped'] as const).map(
        async (status) => [status, await Order.countDocuments({ orderStatus: status })] as const,
      ),
    ),
    Product.find({ isActive: true, 'variants.stock': { $lte: LOW_STOCK } })
      .select('title slug images variants')
      .lean(),
    Payment.countDocuments({ needsReview: true }),
  ]);

  const lowStock = lowStockProducts
    .flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= LOW_STOCK)
        .map((v) => ({
          productId: String(p._id),
          title: p.title,
          slug: p.slug,
          image: p.images[0] ?? null,
          sku: v.sku,
          size: v.size,
          color: v.color,
          stock: v.stock,
        })),
    )
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 12);

  return {
    days,
    ...summarizeOrders(orders, days),
    newCustomers,
    pipeline: Object.fromEntries(pipeline) as Record<'pending' | 'processing' | 'shipped', number>,
    lowStock,
    refundsNeeded,
  };
};

// ─── Orders ───────────────────────────────────────────────────

const listOrders = async (q: {
  page: number;
  limit: number;
  search?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
}) => {
  const filter: QueryFilter<IOrder> = {};
  if (q.status) filter.orderStatus = q.status;
  if (q.paymentStatus) filter.paymentStatus = q.paymentStatus;
  if (q.paymentMethod) filter.paymentMethod = q.paymentMethod;
  if (q.search) {
    const phone = normalizeBdPhone(q.search);
    const text = new RegExp(escapeRegex(q.search), 'i');
    filter.$or = [
      { orderNumber: new RegExp(escapeRegex(q.search.toUpperCase())) },
      { 'shippingAddress.fullName': text },
      ...(phone ? [{ 'shippingAddress.phone': phone }] : []),
    ];
  }
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .select(
        'orderNumber total orderStatus paymentStatus paymentMethod shippingMethod shippingAddress.fullName shippingAddress.phone shippingAddress.district items.quantity coupon createdAt',
      )
      .lean(),
    Order.countDocuments(filter),
  ]);
  return {
    data: orders.map(({ items, shippingAddress, ...o }) => ({
      ...o,
      customer: shippingAddress,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    })),
    meta: meta(q.page, q.limit, total),
  };
};

const getOrder = async (orderNumber: string) => {
  const order = await Order.findOne({ orderNumber })
    .select('+adminLog -checkoutId')
    .populate('user', 'name email phone createdAt')
    .populate('adminLog.by', 'name email')
    .lean();
  if (!order) throw new AppError(404, 'Order not found');
  const payments = await Payment.find({ order: order._id })
    .sort({ createdAt: 1 })
    .select('tranId status amount failureReason cardType bankTranId needsReview paidAt createdAt')
    .lean();
  return { ...order, payments };
};

const logEntry = (action: string, adminId: string, note?: string) => ({
  action,
  note: note || undefined,
  by: adminId,
  at: new Date(),
});

const updateOrderStatus = async (
  orderNumber: string,
  to: OrderStatus,
  adminId: string,
  note?: string,
) => {
  const found = await Order.exists({ orderNumber });
  if (!found) throw new AppError(404, 'Order not found');

  await withLock(`order:${String(found._id)}`, async () => {
    const order = await Order.findById(found._id);
    if (!order) throw new AppError(404, 'Order not found');
    if (!canMoveTo(order.orderStatus, to)) {
      throw new AppError(
        400,
        `An order that is "${order.orderStatus}" can't be moved to "${to}".`,
        'BAD_TRANSITION',
      );
    }

    if (to === 'cancelled') {
      const cancelled = await OrderService.cancelAndRelease(order, {
        reason: note || 'Cancelled by RICOVERSE',
        note: note || 'Cancelled by RICOVERSE',
        from: ['pending', 'processing'],
      });
      if (!cancelled) throw new AppError(409, 'The order changed in the meantime. Please reload.');
      // Money already taken online must be refunded → show it in "Refunds to do"
      if (order.paymentStatus === 'paid') {
        await Payment.updateMany(
          { order: order._id, status: 'paid' },
          { $set: { needsReview: true } },
        );
      }
      await Order.updateOne(
        { _id: order._id },
        { $push: { adminLog: logEntry('Cancelled', adminId, note) } },
      );
      return;
    }

    // Online orders are only prepared once paid (or switched to cash on delivery)
    if (order.paymentMethod === 'sslcommerz' && order.paymentStatus !== 'paid') {
      throw new AppError(
        400,
        'This order is waiting for its online payment. It can be prepared once paid.',
        'NOT_PAID',
      );
    }

    const codCollected =
      to === 'delivered' && order.paymentMethod === 'cod' && order.paymentStatus === 'unpaid';
    const notes = {
      processing: 'Being prepared',
      shipped: 'Handed to the courier',
      delivered: 'Delivered',
    } as const;
    const moved = await Order.updateOne(
      { _id: order._id, orderStatus: order.orderStatus },
      {
        $set: { orderStatus: to, ...(codCollected && { paymentStatus: 'paid' }) },
        $push: {
          statusHistory: {
            status: to,
            note: note || notes[to as keyof typeof notes],
            at: new Date(),
          },
          adminLog: logEntry(
            `Status → ${to}${codCollected ? ' (cash collected)' : ''}`,
            adminId,
            note,
          ),
        },
      },
    );
    if (moved.modifiedCount !== 1)
      throw new AppError(409, 'The order changed in the meantime. Please reload.');
  });
  return getOrder(orderNumber);
};

const updateOrderPayment = async (
  orderNumber: string,
  to: 'paid' | 'refunded',
  adminId: string,
  note?: string,
) => {
  const order = await Order.findOne({ orderNumber });
  if (!order) throw new AppError(404, 'Order not found');

  if (to === 'paid') {
    if (
      order.paymentMethod !== 'cod' ||
      order.paymentStatus !== 'unpaid' ||
      order.orderStatus === 'cancelled'
    ) {
      throw new AppError(400, 'Only unpaid cash-on-delivery orders can be marked as paid here.');
    }
  } else if (order.paymentStatus !== 'paid') {
    throw new AppError(400, 'Only paid orders can be marked as refunded.');
  }

  const updated = await Order.updateOne(
    { _id: order._id, paymentStatus: order.paymentStatus },
    {
      $set: { paymentStatus: to },
      $push: {
        adminLog: logEntry(to === 'paid' ? 'Marked paid (cash)' : 'Refund recorded', adminId, note),
      },
    },
  );
  if (updated.modifiedCount !== 1)
    throw new AppError(409, 'The order changed in the meantime. Please reload.');
  if (to === 'refunded')
    await Payment.updateMany({ order: order._id }, { $set: { needsReview: false } });
  return getOrder(orderNumber);
};

/** Online payments that arrived for cancelled orders (or orders cancelled after paying) */
const listRefundsNeeded = async () => {
  const payments = await Payment.find({ needsReview: true })
    .sort({ paidAt: -1 })
    .select('orderNumber tranId amount bankTranId cardType paidAt')
    .lean();
  return payments;
};

// ─── Products & categories ────────────────────────────────────

const listProducts = async (q: {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  status: 'active' | 'hidden' | 'all' | 'archived';
  lowStock?: boolean;
}) => {
  // Archived products only show when asked for (CR-3)
  const filter: QueryFilter<IProduct> = {
    isArchived: q.status === 'archived' ? true : { $ne: true },
  };
  if (q.status === 'active' || q.status === 'hidden') filter.isActive = q.status === 'active';
  if (q.category) filter.category = q.category;
  if (q.lowStock) filter['variants.stock'] = { $lte: LOW_STOCK };
  if (q.search) filter.title = new RegExp(escapeRegex(q.search), 'i');
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ updatedAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .select(
        'title slug images price discountPrice finalPrice totalStock soldCount isActive isArchived isFeatured category variants.stock updatedAt',
      )
      .populate('category', 'name slug')
      .lean(),
    Product.countDocuments(filter),
  ]);
  return {
    data: products.map(({ variants, ...p }) => ({
      ...p,
      lowStockVariants: variants.filter((v) => v.stock <= LOW_STOCK).length,
    })),
    meta: meta(q.page, q.limit, total),
  };
};

/**
 * Show / hide / archive / restore several products at once (CR-3).
 * "show" skips archived products (restore them first); "restore" brings them back hidden.
 */
const bulkProducts = async (ids: string[], action: (typeof BULK_PRODUCT_ACTIONS)[number]) => {
  const update = {
    show: { filter: { isArchived: { $ne: true } }, set: { isActive: true } },
    hide: { filter: {}, set: { isActive: false } },
    archive: { filter: {}, set: { isArchived: true, isActive: false, isFeatured: false } },
    restore: { filter: { isArchived: true }, set: { isArchived: false, isActive: false } },
  }[action];
  const result = await Product.updateMany({ _id: { $in: ids }, ...update.filter }, update.set);
  return { action, matched: ids.length, changed: result.modifiedCount };
};

/** Full product for the editor — hidden products too */
const getProduct = async (id: string) => {
  const product = await Product.findById(id).populate('category', 'name slug').lean();
  if (!product) throw new AppError(404, 'Product not found');
  return product;
};

const listCategories = async () => {
  const categories = await Category.find()
    .sort({ sortOrder: 1, name: 1 })
    .populate('parent', 'name slug')
    .lean();
  const counts = await Promise.all(
    categories.map((c) => Product.countDocuments({ category: c._id })),
  );
  return categories.map((c, i) => ({ ...c, productCount: counts[i] }));
};

// ─── Customers ────────────────────────────────────────────────

const listUsers = async (q: {
  page: number;
  limit: number;
  search?: string;
  role?: 'customer' | 'admin';
}) => {
  const filter: QueryFilter<typeof User> = {};
  if (q.role) filter.role = q.role;
  if (q.search) {
    const text = new RegExp(escapeRegex(q.search), 'i');
    const phone = normalizeBdPhone(q.search);
    filter.$or = [{ name: text }, { email: text }, ...(phone ? [{ phone }] : [])];
  }
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .select('name email phone role createdAt')
      .lean(),
    User.countDocuments(filter),
  ]);
  const orders = await Order.find({
    user: { $in: users.map((u) => u._id) },
    orderStatus: { $ne: 'cancelled' },
  })
    .select('user total createdAt')
    .lean();
  const stats = new Map<
    string,
    { orderCount: number; totalSpent: number; lastOrderAt: Date | null }
  >();
  for (const o of orders) {
    const s = stats.get(String(o.user)) ?? { orderCount: 0, totalSpent: 0, lastOrderAt: null };
    s.orderCount++;
    s.totalSpent += o.total;
    if (!s.lastOrderAt || o.createdAt > s.lastOrderAt) s.lastOrderAt = o.createdAt;
    stats.set(String(o.user), s);
  }
  return {
    data: users.map((u) => ({
      ...u,
      ...(stats.get(String(u._id)) ?? { orderCount: 0, totalSpent: 0, lastOrderAt: null }),
    })),
    meta: meta(q.page, q.limit, total),
  };
};

// ─── Reviews ──────────────────────────────────────────────────

const listReviews = async (q: { page: number; limit: number; hidden?: boolean }) => {
  const filter = q.hidden === undefined ? {} : { isHidden: q.hidden };
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .select('rating title body fit authorName isHidden createdAt product')
      .populate('product', 'title slug')
      .lean(),
    Review.countDocuments(filter),
  ]);
  return { data: reviews, meta: meta(q.page, q.limit, total) };
};

const setReviewHidden = async (reviewId: string, isHidden: boolean) => {
  const review = await Review.findByIdAndUpdate(reviewId, { isHidden }, { new: true });
  if (!review) throw new AppError(404, 'Review not found');
  await ReviewService.refreshProductRating(review.product);
  return review;
};

export const AdminService = {
  getStats,
  listOrders,
  getOrder,
  updateOrderStatus,
  updateOrderPayment,
  listRefundsNeeded,
  listProducts,
  getProduct,
  bulkProducts,
  listCategories,
  listUsers,
  listReviews,
  setReviewHidden,
};
