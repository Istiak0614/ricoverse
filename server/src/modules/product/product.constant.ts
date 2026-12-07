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

const LETTER_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

/** Sort sizes the way shoppers expect: XS S M L XL · 38 39 40 · 2-3Y 4-5Y · One size last */
export const compareSizes = (a: string, b: string) => {
  const rank = (size: string): [number, number] => {
    const upper = size.toUpperCase();
    if (LETTER_SIZES.includes(upper)) return [0, LETTER_SIZES.indexOf(upper)];
    const n = parseFloat(size);
    if (!Number.isNaN(n)) return [size.toUpperCase().endsWith('Y') ? 2 : 1, n];
    return [3, 0]; // "One size" and anything else
  };
  const [ga, va] = rank(a);
  const [gb, vb] = rank(b);
  return ga - gb || va - vb || a.localeCompare(b);
};
