// server/src/modules/product/product.service.ts
import { AppError } from '../../utils/AppError';
import type { Types } from 'mongoose';
import { escapeRegex, QueryBuilder } from '../../utils/QueryBuilder';
import { slugify, uniqueSlug } from '../../utils/slugify';
import { Cart } from '../cart/cart.model';
import { Category } from '../category/category.model';
import { Order } from '../order/order.model';
import { Review } from '../review/review.model';
import { Wishlist } from '../wishlist/wishlist.model';
import {
  compareSizes,
  PRODUCT_LIST_PROJECTION,
  PRODUCT_SEARCH_FIELDS,
  PRODUCT_SORTS,
} from './product.constant';
import { buildProductFilter } from './product.filter';
import type { IProductVariant } from './product.interface';
import { Product } from './product.model';
import type {
  CreateProductInput,
  ProductListQuery,
  UpdateProductInput,
} from './product.validation';

const CATEGORY_FIELDS = { path: 'category', select: 'name slug' };

/** "LINEN-SHIRT-SAND-M" — generated for variants sent without a SKU */
const withSkus = (slug: string, variants: CreateProductInput['variants']): IProductVariant[] =>
  variants.map((v) => ({
    ...v,
    sku: v.sku || `${slug}-${slugify(v.color)}-${slugify(v.size)}`.toUpperCase().slice(0, 40),
  }));

const assertCategoryExists = async (categoryId: string) => {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new AppError(404, 'Category not found');
  }
};

const getProducts = async (q: ProductListQuery) => {
  const filter = await buildProductFilter(q);
  return new QueryBuilder(Product, { page: q.page, limit: q.limit })
    .where(filter)
    .sort(q.sort, PRODUCT_SORTS, 'newest')
    .paginate(12, 48)
    .select(PRODUCT_LIST_PROJECTION)
    .exec({ populate: CATEGORY_FIELDS });
};

/**
 * Options for the shop's filter sidebar, with how many products each option would show.
 * Each group ignores its OWN filter (standard "faceted search"): with size=M selected you
 * still see counts for S, L... so you can add them. Four small queries run in parallel.
 */
const getFilterOptions = async (q: ProductListQuery) => {
  const [sizeFilter, colorFilter, priceFilter, categoryFilter] = await Promise.all([
    buildProductFilter(q, { omit: 'size' }),
    buildProductFilter(q, { omit: 'color' }),
    buildProductFilter(q, { omit: 'price' }),
    buildProductFilter(q, { omit: 'category' }),
  ]);

  const [sizes, colors, price, categories] = await Promise.all([
    // Count products (not variants) per size
    Product.aggregate<{ _id: string; count: number }>([
      { $match: sizeFilter },
      { $unwind: '$variants' },
      { $group: { _id: { product: '$_id', size: '$variants.size' } } },
      { $group: { _id: '$_id.size', count: { $sum: 1 } } },
    ]),
    Product.aggregate<{ _id: { name: string; hex: string }; count: number }>([
      { $match: colorFilter },
      { $unwind: '$colors' },
      { $group: { _id: { name: '$colors.name', hex: '$colors.hex' }, count: { $sum: 1 } } },
    ]),
    // Cheapest and dearest matching product (uses the finalPrice index)
    Promise.all([
      Product.findOne(priceFilter).sort({ finalPrice: 1 }).select('finalPrice').lean(),
      Product.findOne(priceFilter).sort({ finalPrice: -1 }).select('finalPrice').lean(),
    ]),
    Product.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: categoryFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  // "Ivory" and "ivory" (or two slightly different hex codes) are the same colour: merge them,
  // keeping the most common spelling and hex
  const colorMap = new Map<string, { name: string; hex: string; count: number; top: number }>();
  for (const { _id, count } of colors) {
    const key = _id.name.toLowerCase();
    const existing = colorMap.get(key);
    if (!existing) colorMap.set(key, { name: _id.name, hex: _id.hex, count, top: count });
    else {
      existing.count += count;
      if (count > existing.top)
        Object.assign(existing, { name: _id.name, hex: _id.hex, top: count });
    }
  }

  const categoryDocs = await Category.find({
    _id: { $in: categories.map((c) => c._id) },
    isActive: true,
  })
    .select('name slug sortOrder parent')
    .populate<{ parent: { name: string } | null }>('parent', 'name');
  const countById = new Map(categories.map((c) => [String(c._id), c.count]));
  // Women, Men and Kids each have a "Trousers": when more than one shows up, name the parent too
  const nameCount = new Map<string, number>();
  for (const c of categoryDocs) nameCount.set(c.name, (nameCount.get(c.name) ?? 0) + 1);

  return {
    categories: categoryDocs
      .map((c) => ({
        _id: c._id,
        name:
          c.parent && (nameCount.get(c.name) ?? 0) > 1 ? `${c.parent.name} · ${c.name}` : c.name,
        slug: c.slug,
        count: countById.get(String(c._id)) ?? 0,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    sizes: sizes
      .map((s) => ({ value: s._id, count: s.count }))
      .sort((a, b) => compareSizes(a.value, b.value)),
    colors: [...colorMap.values()]
      .map(({ name, hex, count }) => ({ name, hex, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    price: { min: price[0]?.finalPrice ?? 0, max: price[1]?.finalPrice ?? 0 },
  };
};

/** Live search: a few matching products and categories for the search box */
const getSuggestions = async (term: string) => {
  const pattern = new RegExp(escapeRegex(term.trim()), 'i');
  const [products, categories] = await Promise.all([
    Product.find({
      isActive: true,
      $or: PRODUCT_SEARCH_FIELDS.map((field) => ({ [field]: pattern })),
    })
      .sort({ soldCount: -1, createdAt: -1 })
      .limit(6)
      .select('title slug price discountPrice finalPrice images category')
      .populate(CATEGORY_FIELDS),
    Category.find({ isActive: true, name: pattern }).limit(4).select('name slug'),
  ]);
  return { products, categories };
};

const getBySlug = async (slug: string) => {
  const product = await Product.findOne({ slug, isActive: true }).populate(CATEGORY_FIELDS);
  if (!product) throw new AppError(404, 'Product not found');
  return product;
};

/** "You might also like": same category, best sellers first */
const getRelated = async (slug: string, limit = 4) => {
  const product = await Product.findOne({ slug, isActive: true }).select('_id category');
  if (!product) throw new AppError(404, 'Product not found');
  return Product.find({ isActive: true, category: product.category, _id: { $ne: product._id } })
    .sort({ soldCount: -1, createdAt: -1 })
    .limit(limit)
    .select(PRODUCT_LIST_PROJECTION)
    .populate(CATEGORY_FIELDS);
};

const create = async (payload: CreateProductInput) => {
  await assertCategoryExists(payload.category);
  const slug = await uniqueSlug(payload.title, (s) => Product.exists({ slug: s }));
  const product = await Product.create({
    ...payload,
    slug,
    variants: withSkus(slug, payload.variants),
  });
  return product.populate(CATEGORY_FIELDS);
};

const update = async (id: string, payload: UpdateProductInput) => {
  const product = await Product.findById(id);
  if (!product) throw new AppError(404, 'Product not found');
  if (payload.category) await assertCategoryExists(payload.category);

  // Validate variant colours against the colours after this update
  const colors = payload.colors ?? product.colors;
  const variants = payload.variants ?? product.variants;
  const colorNames = new Set(colors.map((c) => c.name.toLowerCase()));
  const orphan = variants.find((v) => !colorNames.has(v.color.toLowerCase()));
  if (orphan)
    throw new AppError(400, `Variant colour "${orphan.color}" is not in the colours list`);

  const price = payload.price ?? product.price;
  const discount =
    payload.discountPrice === undefined ? product.discountPrice : payload.discountPrice;
  if (discount != null && discount >= price) {
    throw new AppError(400, 'Discount price must be lower than the price');
  }

  if (product.isArchived && payload.isActive) {
    throw new AppError(409, 'Restore this product from the archive first', 'ARCHIVED');
  }

  // The slug never changes on update, so shared links keep working
  const { variants: newVariants, ...rest } = payload;
  product.set(rest);
  if (newVariants) product.set('variants', withSkus(product.slug, newVariants));
  await product.save(); // .save() runs the hook that recalculates finalPrice and totalStock
  return product.populate(CATEGORY_FIELDS);
};

/** How many orders contain this product — decides between delete and archive */
const countOrders = (id: string | Types.ObjectId) => Order.countDocuments({ 'items.product': id });

/** What "Delete" will do, so the admin sees it before confirming */
const deleteCheck = async (id: string) => {
  const product = await Product.findById(id).select('title isArchived');
  if (!product) throw new AppError(404, 'Product not found');
  const orderCount = await countOrders(product._id);
  return { orderCount, willArchive: orderCount > 0, isArchived: product.isArchived };
};

/**
 * Delete (CR-3). A product nobody has ordered is removed for good, along with its place in
 * carts and wishlists and its reviews. A product that is in any order is archived instead:
 * hidden everywhere, kept for order history and reports, and restorable.
 * If someone orders it in the split second before it's removed, that order still has its own
 * copy of the item (title, price, image), and a later order can't reserve stock on a deleted
 * product — so nothing breaks.
 */
const remove = async (id: string) => {
  const product = await Product.findById(id).select('_id title');
  if (!product) throw new AppError(404, 'Product not found');
  if ((await countOrders(product._id)) > 0) {
    await Product.updateOne(
      { _id: product._id },
      { isArchived: true, isActive: false, isFeatured: false },
    );
    return { result: 'archived' as const, title: product.title };
  }
  await Promise.all([
    Cart.updateMany(
      { 'items.product': product._id },
      { $pull: { items: { product: product._id } } },
    ),
    Wishlist.updateMany(
      { 'items.product': product._id },
      { $pull: { items: { product: product._id } } },
    ),
    Review.deleteMany({ product: product._id }),
  ]);
  await Product.deleteOne({ _id: product._id });
  return { result: 'deleted' as const, title: product.title };
};

/** Back from the archive — comes back hidden, so the admin can check it before showing it */
const restore = async (id: string) => {
  const product = await Product.findByIdAndUpdate(
    id,
    { isArchived: false, isActive: false },
    { new: true },
  );
  if (!product) throw new AppError(404, 'Product not found');
  return product;
};

export const ProductService = {
  getProducts,
  getFilterOptions,
  getSuggestions,
  getBySlug,
  getRelated,
  create,
  update,
  deleteCheck,
  remove,
  restore,
};
