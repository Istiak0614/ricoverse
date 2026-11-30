// client/src/lib/product.ts
// Small helpers shared by product components.
import type { ImageKind } from '@/components/product/ProductImage';

/** Products added in the last 7 days get a "New" badge */
export const isNewProduct = (createdAt: string) =>
  Date.now() - new Date(createdAt).getTime() < 7 * 86_400_000;

/** Percentage off, rounded: getDiscountPercent(5000, 4000) → 20 */
export const getDiscountPercent = (price: number, discountPrice?: number) =>
  typeof discountPrice === 'number' && discountPrice < price
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

/** Guess a placeholder icon from a category name */
export const kindFromCategory = (category: string): ImageKind => {
  const c = category.toLowerCase();
  if (c.includes('bag')) return 'bag';
  if (c.includes('shoe') || c.includes('loafer')) return 'shoe';
  if (c.includes('watch')) return 'watch';
  if (c.includes('jewel')) return 'jewellery';
  if (c.includes('dress') || c.includes('kurti')) return 'dress';
  return 'shirt';
};
