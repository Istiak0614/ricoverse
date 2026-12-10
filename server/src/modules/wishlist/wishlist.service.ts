// server/src/modules/wishlist/wishlist.service.ts
// Add and remove are idempotent (adding twice = still saved once). That is safer than a
// "toggle" endpoint when a customer double-taps the heart or has two tabs open.
import { Types } from 'mongoose';
import { AppError } from '../../utils/AppError';
import { PRODUCT_LIST_PROJECTION } from '../product/product.constant';
import { Product } from '../product/product.model';
import { MAX_WISHLIST_ITEMS, Wishlist } from './wishlist.model';

const idsOf = (items: { product: Types.ObjectId }[]) => items.map((i) => String(i.product));

/** Just the ids — enough to fill the hearts on every product card */
const getIds = async (userId: string) => {
  const wishlist = await Wishlist.findOne({ user: userId }).lean();
  return { productIds: wishlist ? idsOf(wishlist.items) : [] };
};

/** Saved products for the wishlist page, newest saved first. Hidden products are left out. */
const getWishlist = async (userId: string) => {
  const wishlist = await Wishlist.findOne({ user: userId }).lean();
  const ids = wishlist ? idsOf(wishlist.items) : [];
  const products = await Product.find({ _id: { $in: ids }, isActive: true })
    .select(PRODUCT_LIST_PROJECTION)
    .populate('category', 'name slug')
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const ordered = ids.flatMap((id) => byId.get(id) ?? []);
  return { products: ordered, productIds: ordered.map((p) => String(p._id)) };
};

const addProduct = async (userId: string, productId: string) => {
  if (!(await Product.exists({ _id: productId, isActive: true }))) {
    throw new AppError(404, 'Product not found');
  }
  const wishlist =
    (await Wishlist.findOne({ user: userId })) ??
    (await Wishlist.create({ user: userId, items: [] }));

  if (!wishlist.items.some((i) => String(i.product) === productId)) {
    if (wishlist.items.length >= MAX_WISHLIST_ITEMS) {
      throw new AppError(400, `You can save up to ${MAX_WISHLIST_ITEMS} pieces`);
    }
    wishlist.items.unshift({ product: new Types.ObjectId(productId), addedAt: new Date() });
    await wishlist.save();
  }
  return { productIds: idsOf(wishlist.items) };
};

const removeProduct = async (userId: string, productId: string) => {
  const wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) return { productIds: [] };
  wishlist.items = wishlist.items.filter((i) => String(i.product) !== productId);
  await wishlist.save();
  return { productIds: idsOf(wishlist.items) };
};

export const WishlistService = { getIds, getWishlist, addProduct, removeProduct };
