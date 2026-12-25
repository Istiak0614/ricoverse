// server/src/modules/product/product.filter.ts
// Turns the shop's query string into a MongoDB filter. Used by the product list AND by the
// filter-options endpoint, so both always agree on what "matches" means.
import { Types } from 'mongoose';
import { escapeRegex } from '../../utils/QueryBuilder';
import { CategoryService } from '../category/category.service';
import { PRODUCT_SEARCH_FIELDS } from './product.constant';
import type { ProductListQuery } from './product.validation';

/** Filters a facet can ignore (see getFilterOptions) */
export type FacetKey = 'category' | 'size' | 'color' | 'price';

const exactInsensitive = (values: string[]) =>
  values.map((v) => new RegExp(`^${escapeRegex(v)}$`, 'i'));

export const buildProductFilter = async (
  q: ProductListQuery,
  { omit }: { omit?: FacetKey } = {},
): Promise<Record<string, unknown>> => {
  const filter: Record<string, unknown> = { isActive: true };
  const and: Record<string, unknown>[] = [];

  if (q.category?.length && omit !== 'category') {
    // Each slug includes its sub-categories; unknown slugs simply match nothing
    const idLists = await Promise.all(q.category.map(CategoryService.getIdsWithChildren));
    const ids = idLists.flatMap((list) => list ?? []);
    filter.category = { $in: ids as Types.ObjectId[] };
  }
  if (q.gender) {
    // Unisex pieces show up for everyone
    filter.gender = q.gender === 'unisex' ? 'unisex' : { $in: [q.gender, 'unisex'] };
  }
  if (omit !== 'price' && (q.minPrice !== undefined || q.maxPrice !== undefined)) {
    filter.finalPrice = {
      ...(q.minPrice !== undefined && { $gte: q.minPrice }),
      ...(q.maxPrice !== undefined && { $lte: q.maxPrice }),
    };
  }
  // Several sizes/colours = "any of them" (S or M), not "all of them"
  if (q.size?.length && omit !== 'size') filter['variants.size'] = { $in: q.size };
  if (q.color?.length && omit !== 'color') {
    filter['colors.name'] = { $in: exactInsensitive(q.color) };
  }
  if (q.tag) filter.tags = q.tag;
  if (q.slugs?.length) filter.slug = { $in: q.slugs };
  if (q.sale) filter.discountPrice = { $ne: null };
  if (q.inStock) filter.totalStock = { $gt: 0 };
  if (q.featured) filter.isFeatured = true;

  const term = q.search?.trim();
  if (term) {
    const pattern = new RegExp(escapeRegex(term), 'i');
    and.push({ $or: PRODUCT_SEARCH_FIELDS.map((field) => ({ [field]: pattern })) });
  }

  if (and.length) filter.$and = and;
  return filter;
};
