// client/src/lib/shopTitle.ts
// Turns the Shop filters into a heading: ?gender=men&category=shirts → "Men's Shirts"
// Two categories read "Dresses & Shirts"; three or more are left out of the heading.
import type { Category, ProductListParams } from '@/types/product';

const GENDER_LABEL = { women: "Women's", men: "Men's", kids: "Kids'", unisex: 'Unisex' } as const;
const GENDER_ALONE = { women: 'Women', men: 'Men', kids: 'Kids', unisex: 'Unisex' } as const;
const TAG_LABEL: Record<string, string> = {
  eid: 'The Eid Edit',
  linen: 'Linen Season',
  work: 'Workwear',
  tailoring: 'Tailoring',
};

export const getShopHeading = (params: ProductListParams, categories: Category[] = []) => {
  if (params.search) {
    return { title: `"${params.search}"`, eyebrow: 'Search results' };
  }

  const names = (params.category ?? '')
    .split(',')
    .filter(Boolean)
    .map((slug) => categories.find((c) => c.slug === slug)?.name ?? slug.replace(/-/g, ' '));
  const categoryName = names.length <= 2 ? names.join(' & ') : '';

  let title: string;
  if (params.tag && TAG_LABEL[params.tag]) title = TAG_LABEL[params.tag];
  else if (params.gender && categoryName) title = `${GENDER_LABEL[params.gender]} ${categoryName}`;
  else if (params.gender) title = GENDER_ALONE[params.gender];
  else if (categoryName) title = categoryName.charAt(0).toUpperCase() + categoryName.slice(1);
  else if (params.sale) title = 'Sale';
  else if (params.sort === 'popular') title = 'Best sellers';
  else title = 'All pieces';

  const eyebrow =
    params.sale && title !== 'Sale'
      ? 'Sale'
      : params.sort === 'newest' && title === 'All pieces'
        ? 'New in'
        : 'Shop';
  return { title, eyebrow };
};
