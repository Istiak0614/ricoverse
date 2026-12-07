// client/src/hooks/useShopParams.ts
// The Shop page keeps its filters, sort and page in the URL
//   /shop?gender=men&size=S,M&color=ivory&minPrice=2000&sort=price_asc&page=2
// so results can be shared, bookmarked and restored with Back/Forward.
// Lists (category, size, color) are comma-separated, exactly as the API expects.
import { useSearchParams } from 'react-router';
import type { FlagFilter, ListFilter, SelectedFilters } from '@/components/shop/FilterPanel';
import type { Gender, ProductListParams, ProductSort } from '@/types/product';

const SORTS: ProductSort[] = ['newest', 'popular', 'price_asc', 'price_desc', 'rating'];
const GENDERS: Gender[] = ['women', 'men', 'kids', 'unisex'];
export const SHOP_PAGE_SIZE = 12;

/** URL key for each sidebar list */
const LIST_KEY: Record<ListFilter, 'category' | 'size' | 'color'> = {
  categories: 'category',
  sizes: 'size',
  colors: 'color',
};

const toInt = (value: string | null) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

const toList = (value: string | null) =>
  [
    ...new Set(
      (value ?? '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ].slice(0, 20);

export function useShopParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const get = (key: string) => searchParams.get(key) || undefined;

  const sortParam = get('sort') as ProductSort | undefined;
  const genderParam = get('gender') as Gender | undefined;

  // What the sidebar shows as ticked
  const selected: SelectedFilters = {
    categories: toList(searchParams.get('category')),
    sizes: toList(searchParams.get('size')),
    colors: toList(searchParams.get('color')),
    minPrice: toInt(searchParams.get('minPrice')),
    maxPrice: toInt(searchParams.get('maxPrice')),
    sale: searchParams.get('sale') === 'true',
    inStock: searchParams.get('inStock') === 'true',
  };

  // What the API receives. Invalid values in the URL are ignored instead of causing an error.
  const params: ProductListParams = {
    search: get('search'),
    category: selected.categories.join(',') || undefined,
    gender: genderParam && GENDERS.includes(genderParam) ? genderParam : undefined,
    tag: get('tag'),
    size: selected.sizes.join(',') || undefined,
    color: selected.colors.join(',') || undefined,
    minPrice: selected.minPrice,
    maxPrice: selected.maxPrice,
    sale: selected.sale || undefined,
    inStock: selected.inStock || undefined,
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
      // Any filter change goes back to page 1 (page 3 of the old results may not exist)
      if (resetPage) next.delete('page');
      return next;
    });
  };

  /** Number of sidebar filters applied (badge on the mobile Filters button) */
  const activeFilterCount =
    selected.categories.length +
    selected.sizes.length +
    selected.colors.length +
    (selected.minPrice !== undefined || selected.maxPrice !== undefined ? 1 : 0) +
    (selected.sale ? 1 : 0) +
    (selected.inStock ? 1 : 0);

  const hasFilters = Boolean(activeFilterCount || params.search || params.gender || params.tag);

  return {
    params,
    selected,
    activeFilterCount,
    hasFilters,
    setSort: (sort: ProductSort) => update({ sort: sort === 'newest' ? undefined : sort }),
    setPage: (page: number) =>
      update({ page: page > 1 ? String(page) : undefined }, { resetPage: false }),
    /** Tick or untick one category / size / colour */
    toggleList: (group: ListFilter, value: string) => {
      const current = selected[group];
      const exists = current.some((v) => v.toLowerCase() === value.toLowerCase());
      const next = exists
        ? current.filter((v) => v.toLowerCase() !== value.toLowerCase())
        : [...current, value];
      update({ [LIST_KEY[group]]: next.join(',') || undefined });
    },
    toggleFlag: (flag: FlagFilter) => update({ [flag]: selected[flag] ? undefined : 'true' }),
    setPrice: ({ min, max }: { min?: number; max?: number }) =>
      update({ minPrice: min?.toString(), maxPrice: max?.toString() }),
    /** Remove the sidebar filters but keep the page's context (gender, search, collection, sort) */
    clearSidebarFilters: () =>
      update({
        category: undefined,
        size: undefined,
        color: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        sale: undefined,
        inStock: undefined,
      }),
    /** Remove everything (empty-results "Clear filters") */
    clearFilters: () => setSearchParams({}),
  };
}
