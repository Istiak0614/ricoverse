// client/src/hooks/useShopParams.ts
// The Shop page keeps its filters, sort and page in the URL (?gender=men&sort=price_asc&page=2),
// so results can be shared, bookmarked and restored with Back/Forward.
// WEB-5 adds more filters (size, colour, price) — they already work here if present in the URL.
import { useSearchParams } from 'react-router';
import type { Gender, ProductListParams, ProductSort } from '@/types/product';

const SORTS: ProductSort[] = ['newest', 'popular', 'price_asc', 'price_desc', 'rating'];
const GENDERS: Gender[] = ['women', 'men', 'kids', 'unisex'];
export const SHOP_PAGE_SIZE = 12;

const toInt = (value: string | null) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

export function useShopParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const get = (key: string) => searchParams.get(key) || undefined;

  const sortParam = get('sort') as ProductSort | undefined;
  const genderParam = get('gender') as Gender | undefined;

  // Invalid values in the URL are ignored instead of causing an API error
  const params: ProductListParams = {
    search: get('search'),
    category: get('category'),
    gender: genderParam && GENDERS.includes(genderParam) ? genderParam : undefined,
    tag: get('tag'),
    size: get('size'),
    color: get('color'),
    minPrice: toInt(searchParams.get('minPrice')),
    maxPrice: toInt(searchParams.get('maxPrice')),
    sale: searchParams.get('sale') === 'true' || undefined,
    inStock: searchParams.get('inStock') === 'true' || undefined,
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : 'newest',
    page: toInt(searchParams.get('page')) ?? 1,
    limit: SHOP_PAGE_SIZE,
  };

  const update = (changes: Record<string, string | undefined>, { resetPage = true } = {}) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      );
      if (resetPage) next.delete('page');
      return next;
    });
  };

  const hasFilters = Boolean(
    params.search ||
    params.category ||
    params.gender ||
    params.tag ||
    params.size ||
    params.color ||
    params.minPrice ||
    params.maxPrice ||
    params.sale ||
    params.inStock,
  );

  return {
    params,
    hasFilters,
    setSort: (sort: ProductSort) => update({ sort: sort === 'newest' ? undefined : sort }),
    setPage: (page: number) =>
      update({ page: page > 1 ? String(page) : undefined }, { resetPage: false }),
    clearFilters: () => setSearchParams({}),
  };
}
