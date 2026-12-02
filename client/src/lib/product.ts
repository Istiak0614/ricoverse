// client/src/lib/product.ts
// Small helpers shared by product components.
import type { ImageKind, ImageTone } from '@/components/product/ProductImage';
import type { Product, ProductSort } from '@/types/product';

/** Products added in the last 7 days get a "New" badge */
export const isNewProduct = (createdAt: string) =>
  Date.now() - new Date(createdAt).getTime() < 7 * 86_400_000;

/** Percentage off, rounded: getDiscountPercent(5000, 4000) → 20 */
export const getDiscountPercent = (price: number, discountPrice?: number | null) =>
  typeof discountPrice === 'number' && discountPrice < price
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

/** Guess a placeholder icon from a category name */
export const kindFromCategory = (category: string): ImageKind => {
  const c = category.toLowerCase();
  if (c.includes('bag') || c.includes('wallet')) return 'bag';
  if (c.includes('shoe') || c.includes('loafer')) return 'shoe';
  if (c.includes('watch')) return 'watch';
  if (c.includes('jewel') || c.includes('sunglass')) return 'jewellery';
  if (c.includes('dress') || c.includes('kurti')) return 'dress';
  return 'shirt';
};

const TONES: ImageTone[] = ['sand', 'clay', 'stone', 'taupe', 'olive', 'cream'];

/** A stable placeholder colour per product, so the grid isn't all one shade */
export const toneFromId = (id: string): ImageTone => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
};

/** Sizes in the order the product lists them (first appearance) */
export const getSizes = (product: Pick<Product, 'variants'>) => [
  ...new Set(product.variants.map((v) => v.size)),
];

/** Stock for one size + colour (0 if that combination doesn't exist) */
export const getStock = (product: Pick<Product, 'variants'>, color: string, size: string) =>
  product.variants.find((v) => v.color === color && v.size === size)?.stock ?? 0;

/** Total stock for a colour across all sizes */
export const getColorStock = (product: Pick<Product, 'variants'>, color: string) =>
  product.variants.filter((v) => v.color === color).reduce((sum, v) => sum + v.stock, 0);

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Best selling' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];
