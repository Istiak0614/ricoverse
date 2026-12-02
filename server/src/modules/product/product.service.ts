// server/src/modules/product/product.service.ts
import { AppError } from '../../utils/AppError';
import { escapeRegex, QueryBuilder } from '../../utils/QueryBuilder';
import { slugify, uniqueSlug } from '../../utils/slugify';
import { Category } from '../category/category.model';
import { CategoryService } from '../category/category.service';
import { PRODUCT_LIST_PROJECTION, PRODUCT_SEARCH_FIELDS, PRODUCT_SORTS } from './product.constant';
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
  const builder = new QueryBuilder(Product, { page: q.page, limit: q.limit }).where({
    isActive: true,
  });

  if (q.category) {
    const ids = await CategoryService.getIdsWithChildren(q.category);
    // Unknown category → no results (rather than ignoring the filter)
    builder.where({ category: { $in: ids ?? [] } });
  }
  if (q.gender) {
    // Unisex pieces show up for everyone
    builder.where({ gender: q.gender === 'unisex' ? 'unisex' : { $in: [q.gender, 'unisex'] } });
  }
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    builder.where({
      finalPrice: {
        ...(q.minPrice !== undefined && { $gte: q.minPrice }),
        ...(q.maxPrice !== undefined && { $lte: q.maxPrice }),
      },
    });
  }
  if (q.size) builder.where({ 'variants.size': q.size });
  if (q.color) builder.where({ 'colors.name': new RegExp(`^${escapeRegex(q.color)}$`, 'i') });
  if (q.tag) builder.where({ tags: q.tag });
  if (q.sale) builder.where({ discountPrice: { $ne: null } });
  if (q.inStock) builder.where({ totalStock: { $gt: 0 } });
  if (q.featured) builder.where({ isFeatured: true });

  return builder
    .search(q.search, PRODUCT_SEARCH_FIELDS)
    .sort(q.sort, PRODUCT_SORTS, 'newest')
    .paginate(12, 48)
    .select(PRODUCT_LIST_PROJECTION)
    .exec({ populate: CATEGORY_FIELDS });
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

  // The slug never changes on update, so shared links keep working
  const { variants: newVariants, ...rest } = payload;
  product.set(rest);
  if (newVariants) product.set('variants', withSkus(product.slug, newVariants));
  await product.save(); // .save() runs the hook that recalculates finalPrice and totalStock
  return product.populate(CATEGORY_FIELDS);
};

/** Soft delete: hidden from the shop, but old orders can still show it */
const remove = async (id: string) => {
  const product = await Product.findByIdAndUpdate(id, { isActive: false });
  if (!product) throw new AppError(404, 'Product not found');
};

export const ProductService = { getProducts, getBySlug, getRelated, create, update, remove };
