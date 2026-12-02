// server/src/modules/product/product.constant.ts
import type { SortOrder } from 'mongoose';

export const GENDERS = ['women', 'men', 'kids', 'unisex'] as const;
export type Gender = (typeof GENDERS)[number];

/** The only sorts the API accepts (?sort=...) */
export const PRODUCT_SORTS = {
  newest: { createdAt: -1 },
  price_asc: { finalPrice: 1 },
  price_desc: { finalPrice: -1 },
  popular: { soldCount: -1, ratingAvg: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
} satisfies Record<string, Record<string, SortOrder>>;

export type ProductSort = keyof typeof PRODUCT_SORTS;
export const PRODUCT_SORT_KEYS = Object.keys(PRODUCT_SORTS) as [ProductSort, ...ProductSort[]];

/** Fields searched by ?search= */
export const PRODUCT_SEARCH_FIELDS = ['title', 'tags', 'material'];

/** Fields left out of list responses to keep them small (the detail page loads everything) */
export const PRODUCT_LIST_PROJECTION = '-description -variants';
