// server/src/modules/cart/cart.service.ts
// The cart only stores { product, sku, quantity }. Every response is priced from the
// current Product data, so price changes, sales and stock are always up to date.
import { Types } from 'mongoose';
import { AppError } from '../../utils/AppError';
import type { IProduct } from '../product/product.interface';
import { Product } from '../product/product.model';
import { MAX_CART_LINES, MAX_QTY_PER_LINE } from './cart.constant';
import type { CartItemInput, CartLine, CartView, ICartItem } from './cart.interface';
import { Cart } from './cart.model';
import type { AddCartItemInput, GuestItemsInput } from './cart.validation';

type CartProduct = Pick<
  IProduct,
  'title' | 'slug' | 'images' | 'colors' | 'variants' | 'price' | 'finalPrice' | 'isActive'
> & { _id: Types.ObjectId; category: { name: string } | null };

const PRODUCT_FIELDS = 'title slug images colors variants price finalPrice isActive category';

const loadProducts = async (ids: string[]) => {
  const unique = [...new Set(ids)].filter((id) => Types.ObjectId.isValid(id));
  if (unique.length === 0) return new Map<string, CartProduct>();
  const products = await Product.find({ _id: { $in: unique } })
    .select(PRODUCT_FIELDS)
    .populate('category', 'name')
    .lean<CartProduct[]>();
  return new Map(products.map((p) => [String(p._id), p]));
};

const findVariant = (product: CartProduct | undefined, sku: string) =>
  product?.isActive ? product.variants.find((v) => v.sku === sku) : undefined;

const toLine = (item: CartItemInput, product: CartProduct | undefined): CartLine => {
  const variant = findVariant(product, item.sku);
  const stock = variant?.stock ?? 0;
  const maxQuantity = Math.min(stock, MAX_QTY_PER_LINE);
  const quantity = Math.min(item.quantity, Math.max(maxQuantity, 1));
  const status: CartLine['status'] = !variant
    ? 'unavailable'
    : stock === 0
      ? 'out_of_stock'
      : item.quantity > maxQuantity
        ? 'reduced'
        : 'ok';
  const unitPrice = product?.finalPrice ?? 0;
  const counts = status === 'ok' || status === 'reduced';

  return {
    productId: item.productId,
    sku: item.sku,
    title: product?.title ?? 'Item no longer available',
    slug: product?.slug ?? '',
    image: product?.images[0] ?? null,
    category: product?.category?.name ?? '',
    size: variant?.size ?? '',
    color: variant?.color ?? '',
    colorHex: product?.colors.find((c) => c.name === variant?.color)?.hex ?? null,
    unitPrice,
    price: product?.price ?? 0,
    quantity,
    requestedQuantity: item.quantity,
    stock,
    maxQuantity,
    lineTotal: counts ? unitPrice * quantity : 0,
    status,
  };
};

/** Price a list of items (used for user carts and for guest-bag quotes) */
const buildView = async (items: CartItemInput[]): Promise<CartView> => {
  const products = await loadProducts(items.map((i) => i.productId));
  const lines = items.map((item) => toLine(item, products.get(item.productId)));
  const buyable = lines.filter((l) => l.status === 'ok' || l.status === 'reduced');
  return {
    items: lines,
    itemCount: buyable.reduce((sum, l) => sum + l.quantity, 0),
    subtotal: buyable.reduce((sum, l) => sum + l.lineTotal, 0),
    hasIssues: lines.some((l) => l.status !== 'ok'),
  };
};

const toInputs = (items: ICartItem[]): CartItemInput[] =>
  items.map((i) => ({ productId: String(i.product), sku: i.sku, quantity: i.quantity }));

const findOrCreateCart = async (userId: string) =>
  (await Cart.findOne({ user: userId })) ?? (await Cart.create({ user: userId, items: [] }));

const sameLine = (item: ICartItem, productId: string, sku: string) =>
  String(item.product) === productId && item.sku === sku;

/** Throws a friendly error if `quantity` of this variant can't be bought */
const assertCanBuy = async (productId: string, sku: string, quantity: number) => {
  const product = (await loadProducts([productId])).get(productId);
  const variant = findVariant(product, sku);
  if (!product || !variant) throw new AppError(404, 'This item is no longer available');
  if (variant.stock === 0) {
    throw new AppError(409, `${variant.color} / ${variant.size} is sold out`);
  }
  if (quantity > variant.stock) {
    throw new AppError(409, `Only ${variant.stock} left in ${variant.color} / ${variant.size}`);
  }
};

// ─── Signed-in cart ───────────────────────────────────────────

const getCart = async (userId: string) => {
  const cart = await Cart.findOne({ user: userId });
  return buildView(cart ? toInputs(cart.items) : []);
};

const addItem = async (userId: string, { productId, sku, quantity }: AddCartItemInput) => {
  const cart = await findOrCreateCart(userId);
  const existing = cart.items.find((i) => sameLine(i, productId, sku));
  const total = (existing?.quantity ?? 0) + quantity;

  if (total > MAX_QTY_PER_LINE) {
    throw new AppError(400, `You can add up to ${MAX_QTY_PER_LINE} of each item`);
  }
  if (!existing && cart.items.length >= MAX_CART_LINES) {
    throw new AppError(400, `A bag can hold up to ${MAX_CART_LINES} different items`);
  }
  await assertCanBuy(productId, sku, total);

  if (existing) existing.quantity = total;
  else
    cart.items.push({ product: new Types.ObjectId(productId), sku, quantity, addedAt: new Date() });
  await cart.save();
  return buildView(toInputs(cart.items));
};

const updateItem = async (userId: string, productId: string, sku: string, quantity: number) => {
  const cart = await Cart.findOne({ user: userId });
  const line = cart?.items.find((i) => sameLine(i, productId, sku));
  if (!cart || !line) throw new AppError(404, 'This item is not in your bag');
  await assertCanBuy(productId, sku, quantity);
  line.quantity = quantity;
  await cart.save();
  return buildView(toInputs(cart.items));
};

const removeItem = async (userId: string, productId: string, sku: string) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return buildView([]);
  // Removing something that is already gone is fine (double clicks, two tabs)
  cart.items = cart.items.filter((i) => !sameLine(i, productId, sku));
  await cart.save();
  return buildView(toInputs(cart.items));
};

const clearCart = async (userId: string) => {
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return buildView([]);
};

/**
 * Called once after sign-in with the guest bag from the browser.
 * Same variant in both → quantities are added. Everything is capped at stock and 10 per line;
 * invalid, removed or sold-out items are skipped silently.
 */
const mergeGuestItems = async (userId: string, { items }: GuestItemsInput) => {
  const cart = await findOrCreateCart(userId);
  const products = await loadProducts(items.map((i) => i.productId));

  for (const raw of items) {
    const sku = raw.sku.trim().toUpperCase();
    const variant = findVariant(products.get(raw.productId), sku);
    if (!variant || variant.stock === 0) continue;

    const limit = Math.min(variant.stock, MAX_QTY_PER_LINE);
    const existing = cart.items.find((i) => sameLine(i, raw.productId, sku));
    if (existing) {
      existing.quantity = Math.min(existing.quantity + raw.quantity, limit);
    } else if (cart.items.length < MAX_CART_LINES) {
      cart.items.push({
        product: new Types.ObjectId(raw.productId),
        sku,
        quantity: Math.min(raw.quantity, limit),
        addedAt: new Date(),
      });
    }
  }

  await cart.save();
  return buildView(toInputs(cart.items));
};

// ─── Guests ───────────────────────────────────────────────────

/** Price a guest bag without saving anything */
const quote = ({ items }: GuestItemsInput) =>
  buildView(
    items.map((i) => ({
      productId: i.productId,
      sku: i.sku.trim().toUpperCase(),
      quantity: Math.min(i.quantity, MAX_QTY_PER_LINE),
    })),
  );

export const CartService = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  mergeGuestItems,
  quote,
};
