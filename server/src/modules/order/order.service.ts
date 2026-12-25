// server/src/modules/order/order.service.ts
// Placing an order never trusts the browser: items come from the customer's saved cart,
// prices and stock are read fresh, and stock is reserved before the order is saved.
import { config } from '../../config';
import { zoneOf } from '../../constants/bdDistricts';
import { AppError } from '../../utils/AppError';
import { normalizeBdPhone } from '../../utils/phone';
import { withLock } from '../../utils/lock';
import { formatTaka } from '../../utils/money';
import { CartService } from '../cart/cart.service';
import { CouponService } from '../coupon/coupon.service';
import { normalizeCode } from '../coupon/coupon.rules';
import { releaseStock, reserveStock, type StockLine } from '../product/product.stock';
import { UserService } from '../user/user.service';
import {
  CUSTOMER_CANCELLABLE,
  type OrderStatus,
  PAYMENT_METHODS,
  PAYMENT_RULES,
  SHIPPING_RULES,
  SHIPPING_METHODS,
  isPaymentMethodEnabled,
} from './order.constant';
import type { IOrder, IShippingAddress } from './order.interface';
import { Order } from './order.model';
import { generateOrderNumber, quoteShipping } from './order.utils';
import type { CreateOrderInput } from './order.validation';

const isDuplicateKey = (error: unknown, field: string) =>
  typeof error === 'object' &&
  error !== null &&
  (error as { code?: number }).code === 11000 &&
  JSON.stringify(
    (error as { keyPattern?: object }).keyPattern ?? (error as Error).message,
  ).includes(field);

const stockLines = (order: Pick<IOrder, 'items'>): StockLine[] =>
  order.items.map((i) => ({ productId: String(i.product), sku: i.sku, quantity: i.quantity }));

// ─── Checkout options ─────────────────────────────────────────

/** Everything the checkout page needs to show methods and fees */
const getCheckoutOptions = () => ({
  /** Online payments must be completed within this many minutes */
  paymentTimeoutMinutes: config.paymentTimeoutMinutes,
  shippingMethods: SHIPPING_METHODS.map((id) => ({ id, ...SHIPPING_RULES[id] })),
  paymentMethods: PAYMENT_METHODS.map((id) => ({
    id,
    ...PAYMENT_RULES[id],
    enabled: isPaymentMethodEnabled(id),
  })),
});

// ─── Place an order ───────────────────────────────────────────

const resolveAddress = async (userId: string, input: CreateOrderInput) => {
  if (input.addressId) {
    const { label, fullName, phone, district, area, addressLine } = await UserService.getAddress(
      userId,
      input.addressId,
    );
    return { label, fullName, phone, district, area, addressLine } satisfies IShippingAddress;
  }
  const { label, fullName, phone, district, area, addressLine } = input.address!;
  return { label, fullName, phone, district, area, addressLine } satisfies IShippingAddress;
};

/** With a promo code, one order at a time per code, so usage limits can't be overrun */
const createOrder = (userId: string, input: CreateOrderInput) =>
  input.couponCode
    ? withLock(
        `coupon:${normalizeCode(input.couponCode)}`,
        () => createOrderUnlocked(userId, input),
        {
          holdMs: 20_000,
          waitMs: 10_000,
        },
      )
    : createOrderUnlocked(userId, input);

const createOrderUnlocked = async (userId: string, input: CreateOrderInput) => {
  // 1. Same checkout submitted twice (double click, retry after a timeout) → same order
  const existing = await Order.findOne({ checkoutId: input.checkoutId, user: userId });
  if (existing) return { order: existing, created: false };

  // 2. Payment method must be switched on
  if (!isPaymentMethodEnabled(input.paymentMethod)) {
    throw new AppError(
      400,
      'Online payment is not available right now. Please choose cash on delivery.',
    );
  }

  // 3. Address and zone
  const shippingAddress = await resolveAddress(userId, input);
  const zone = zoneOf(shippingAddress.district);

  // 4. Items from the saved cart, priced now
  const cart = await CartService.getCart(userId);
  if (cart.items.length === 0) throw new AppError(400, 'Your bag is empty', 'CART_EMPTY');
  if (cart.hasIssues) {
    throw new AppError(
      409,
      'Some items in your bag changed. Please review your bag before placing the order.',
      'CART_CHANGED',
    );
  }

  // 5. Delivery fee
  const shipping = quoteShipping(zone, cart.subtotal).find(
    (q) => q.method === input.shippingMethod,
  )!;
  if (shipping.fee === null) {
    throw new AppError(400, `${shipping.label} is only available inside Dhaka`);
  }

  // Promo code: taken off the item subtotal, never off delivery (free delivery still counts
  // from the subtotal before the discount)
  const coupon = input.couponCode
    ? await CouponService.evaluate(input.couponCode, userId, cart.subtotal)
    : null;
  const discount = coupon?.discount ?? 0;
  const total = cart.subtotal + shipping.fee - discount;

  // 6. The customer must pay exactly what they saw
  if (input.expectedTotal !== total) {
    throw new AppError(
      409,
      `Your total is now ${formatTaka(total)}. Please check the summary and place your order again.`,
      'TOTAL_CHANGED',
    );
  }

  // 7. Hold the stock (all or nothing)
  const items = cart.items.map((l) => ({
    product: l.productId,
    sku: l.sku,
    title: l.title,
    slug: l.slug,
    image: l.image,
    category: l.category,
    size: l.size,
    color: l.color,
    unitPrice: l.unitPrice,
    price: l.price,
    quantity: l.quantity,
    lineTotal: l.lineTotal,
  }));
  const lines = items.map((i) => ({ productId: i.product, sku: i.sku, quantity: i.quantity }));
  const reservation = await reserveStock(lines);
  if (!reservation.ok) {
    const item = items.find(
      (i) => i.sku === reservation.line.sku && i.product === reservation.line.productId,
    );
    throw new AppError(
      409,
      `${item?.title ?? 'An item'} (${item?.color} / ${item?.size}) just sold out. Please review your bag.`,
      'CART_CHANGED',
    );
  }

  // 8. Save the order (a new number is tried if one is already taken)
  const now = new Date();
  for (let attempt = 0; ; attempt++) {
    try {
      const order = await Order.create({
        orderNumber: generateOrderNumber(now),
        user: userId,
        items,
        shippingAddress,
        shippingZone: zone,
        shippingMethod: input.shippingMethod,
        subtotal: cart.subtotal,
        shippingFee: shipping.fee,
        discount,
        coupon: coupon ? { code: coupon.code, discount: coupon.discount } : undefined,
        total,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cod' ? 'unpaid' : 'pending',
        orderStatus: 'pending',
        statusHistory: [{ status: 'pending', note: 'Order placed', at: now }],
        note: input.note || undefined,
        checkoutId: input.checkoutId,
      });

      // 9. Tidy up: empty the bag, remember a newly typed address
      await CartService.clearCart(userId);
      if (input.address && input.saveAddress) {
        await UserService.addAddress(userId, input.address).catch(() => {
          // Already 5 saved addresses — the order is fine, just don't save this one
        });
      }
      return { order, created: true };
    } catch (error) {
      if (isDuplicateKey(error, 'orderNumber') && attempt < 3) continue;
      await releaseStock(lines);
      // Two identical submits raced past step 1 → return the one that won
      if (isDuplicateKey(error, 'checkoutId')) {
        const winner = await Order.findOne({ checkoutId: input.checkoutId, user: userId });
        if (winner) return { order: winner, created: false };
      }
      throw error;
    }
  }
};

// ─── Customer's orders ────────────────────────────────────────

const getMyOrders = async (userId: string, page: number, limit: number) => {
  const filter = { user: userId };
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('orderNumber items total orderStatus paymentStatus paymentMethod createdAt')
      .lean(),
    Order.countDocuments(filter),
  ]);
  const data = orders.map(({ items, ...order }) => ({
    ...order,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    // A few thumbnails for the list
    preview: items.slice(0, 3).map(({ title, image, category, product }) => ({
      title,
      image,
      category,
      productId: String(product),
    })),
  }));
  return { data, meta: { page, limit, total, totalPage: Math.ceil(total / limit) } };
};

const getMyOrder = async (userId: string, orderNumber: string) => {
  // Someone else's order number answers "not found", never "forbidden"
  const order = await Order.findOne({ orderNumber, user: userId }).select('-checkoutId').lean();
  if (!order) throw new AppError(404, 'Order not found');
  return order;
};

/**
 * Public order tracking (CR-3). Both the order number AND the delivery phone must match, and the
 * answer leaves out the address and the customer's details — only what's needed to follow
 * the parcel. A wrong pair always answers the same "not found", so it can't be used to probe.
 */
const trackOrder = async (orderNumber: string, phoneInput: string) => {
  const phone = normalizeBdPhone(phoneInput);
  const order = phone
    ? await Order.findOne({ orderNumber })
        .select(
          'orderNumber createdAt orderStatus paymentMethod paymentStatus shippingMethod shippingZone statusHistory items.product items.sku items.slug items.category items.title items.image items.size items.color items.quantity items.lineTotal subtotal shippingFee discount coupon total cancelReason shippingAddress.phone shippingAddress.fullName shippingAddress.district',
        )
        .lean()
    : null;
  if (!order || normalizeBdPhone(order.shippingAddress.phone) !== phone) {
    throw new AppError(404, 'No order matches that order number and phone number');
  }
  const { shippingAddress, ...rest } = order;
  return {
    ...rest,
    firstName: shippingAddress.fullName.split(' ')[0],
    district: shippingAddress.district,
  };
};

const cancelMyOrder = async (userId: string, orderNumber: string, reason?: string) => {
  const found = await Order.exists({ orderNumber, user: userId });
  if (!found) throw new AppError(404, 'Order not found');
  // One cancel at a time per order, so stock can never be given back twice
  return withLock(`order:${String(found._id)}`, () => cancelUnlocked(userId, orderNumber, reason));
};

const cancelUnlocked = async (userId: string, orderNumber: string, reason?: string) => {
  const order = await Order.findOne({ orderNumber, user: userId });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.orderStatus === 'cancelled') return getMyOrder(userId, orderNumber);
  if (!CUSTOMER_CANCELLABLE.includes(order.orderStatus) || order.paymentStatus === 'paid') {
    throw new AppError(
      400,
      'This order is already being prepared, so it can no longer be cancelled here. Please contact us.',
    );
  }
  await cancelAndRelease(order, { reason, note: reason || 'Cancelled by customer' });
  return getMyOrder(userId, orderNumber);
};

/**
 * Cancel a still-pending order and give its stock back. Call inside withLock(`order:<id>`).
 * The update is conditional, so if an admin moved the order on at the same moment, nothing happens.
 * Returns true if this call cancelled it.
 */
const cancelAndRelease = async (
  order: Pick<IOrder, 'items'> & { _id: unknown },
  {
    reason,
    note,
    onlyIfUnpaid = false,
    from = CUSTOMER_CANCELLABLE,
  }: { reason?: string; note: string; onlyIfUnpaid?: boolean; from?: OrderStatus[] },
) => {
  const claimed = await Order.updateOne(
    {
      _id: order._id,
      orderStatus: { $in: from },
      // The payment timeout must never cancel an order whose payment just came in
      ...(onlyIfUnpaid && { paymentStatus: { $ne: 'paid' } }),
    },
    {
      $set: { orderStatus: 'cancelled', cancelReason: reason || undefined },
      $push: { statusHistory: { status: 'cancelled', note, at: new Date() } },
    },
  );
  if (claimed.modifiedCount !== 1) return false;
  await releaseStock(stockLines(order));
  return true;
};

/** Online payment didn't work out → pay cash on delivery instead (order stays as it is) */
const switchToCod = async (userId: string, orderNumber: string) => {
  const found = await Order.exists({ orderNumber, user: userId });
  if (!found) throw new AppError(404, 'Order not found');
  return withLock(`order:${String(found._id)}`, async () => {
    const order = await Order.findOne({ _id: found._id });
    if (!order) throw new AppError(404, 'Order not found');
    if (order.paymentMethod === 'cod') return getMyOrder(userId, orderNumber);
    if (order.orderStatus !== 'pending' || order.paymentStatus === 'paid') {
      throw new AppError(400, 'The payment method of this order can no longer be changed.');
    }
    order.paymentMethod = 'cod';
    order.paymentStatus = 'unpaid';
    await order.save();
    return getMyOrder(userId, orderNumber);
  });
};

export const OrderService = {
  getCheckoutOptions,
  createOrder,
  getMyOrders,
  getMyOrder,
  trackOrder,
  cancelMyOrder,
  switchToCod,
  /** For the payment module (unpaid online orders that ran out of time) */
  cancelAndRelease,
};
