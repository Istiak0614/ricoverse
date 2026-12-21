// server/src/modules/coupon/coupon.service.ts
// Promo codes (WEB-11). Usage is counted from real orders that are not cancelled, so a
// cancelled order gives the use back automatically — no counters to keep in step.
import { AppError } from '../../utils/AppError';
import { CartService } from '../cart/cart.service';
import { Order } from '../order/order.model';
import type { ICoupon } from './coupon.interface';
import { Coupon } from './coupon.model';
import { computeDiscount, normalizeCode } from './coupon.rules';

const invalid = (message: string) => new AppError(400, message, 'COUPON_INVALID');

/**
 * Can this customer use this code on this subtotal? Returns the discount or throws COUPON_INVALID.
 * When placing an order, call this inside withLock(`coupon:<CODE>`) so limits can't be overrun.
 */
const evaluate = async (rawCode: string, userId: string, subtotal: number) => {
  const code = normalizeCode(rawCode);
  const coupon = await Coupon.findOne({ code }).lean();
  if (!coupon) throw invalid("We don't recognise that code.");

  const check = computeDiscount(coupon, subtotal);
  if (!check.ok) throw invalid(check.reason);

  const active = { 'coupon.code': code, orderStatus: { $ne: 'cancelled' as const } };
  const [usedByMe, usedByAll] = await Promise.all([
    Order.countDocuments({ ...active, user: userId }),
    coupon.usageLimit ? Order.countDocuments(active) : Promise.resolve(0),
  ]);
  if (usedByMe >= coupon.perUserLimit) {
    throw invalid(
      coupon.perUserLimit === 1
        ? "You've already used this code."
        : `You've used this code ${usedByMe} times (the limit).`,
    );
  }
  if (coupon.usageLimit && usedByAll >= coupon.usageLimit)
    throw invalid('This code has been fully used.');

  return { code, description: coupon.description, discount: check.discount };
};

/** Checkout "Apply" button: checks the code against the customer's saved bag */
const applyToCart = async (userId: string, rawCode: string) => {
  const cart = await CartService.getCart(userId);
  if (cart.items.length === 0) throw new AppError(400, 'Your bag is empty', 'CART_EMPTY');
  const result = await evaluate(rawCode, userId, cart.subtotal);
  return { ...result, subtotal: cart.subtotal };
};

// ─── Admin (UI in WEB-12) ─────────────────────────────────────

const list = async () => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  const counts = await Promise.all(
    coupons.map((c) =>
      Order.countDocuments({ 'coupon.code': c.code, orderStatus: { $ne: 'cancelled' as const } }),
    ),
  );
  return coupons.map((c, i) => ({ ...c, usedCount: counts[i] }));
};

const create = async (input: Partial<ICoupon>) => {
  try {
    return await Coupon.create(input);
  } catch (error) {
    if ((error as { code?: number }).code === 11000)
      throw new AppError(409, 'A coupon with this code already exists');
    throw error;
  }
};

const update = async (couponId: string, input: Partial<ICoupon>) => {
  const coupon = await Coupon.findByIdAndUpdate(couponId, input, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new AppError(404, 'Coupon not found');
  return coupon;
};

/** Codes used by orders are kept (switched off) so old orders still make sense */
const remove = async (couponId: string) => {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) return;
  if (await Order.exists({ 'coupon.code': coupon.code })) {
    coupon.isActive = false;
    await coupon.save();
  } else {
    await coupon.deleteOne();
  }
};

export const CouponService = { evaluate, applyToCart, list, create, update, remove };
