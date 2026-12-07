// client/src/hooks/useProducts.ts
// React Query hooks for the catalogue. Components never call productApi directly.
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { categoryApi, productApi } from '@/api/product.api';
import type { ProductListParams } from '@/types/product';
import { useDebouncedValue } from './useDebouncedValue';

/** Query keys in one place, so later modules can invalidate them (e.g. after an admin edit) */
export const productKeys = {
  all: ['products'] as const,
  list: (params: ProductListParams) => ['products', 'list', params] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
  related: (slug: string) => ['products', 'related', slug] as const,
  filters: (params: ProductListParams) => ['products', 'filters', params] as const,
  suggestions: (q: string) => ['products', 'suggestions', q] as const,
  categories: ['categories'] as const,
};

export const useProducts = (params: ProductListParams) =>
  useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productApi.list(params),
    // Keep showing the current page while the next page or sort loads (no flash of skeletons)
    placeholderData: keepPreviousData,
  });

export const useProduct = (slug: string | undefined) =>
  useQuery({
    queryKey: productKeys.detail(slug ?? ''),
    queryFn: () => productApi.getBySlug(slug!),
    enabled: Boolean(slug),
  });

export const useRelatedProducts = (slug: string | undefined) =>
  useQuery({
    queryKey: productKeys.related(slug ?? ''),
    queryFn: () => productApi.getRelated(slug!),
    enabled: Boolean(slug),
  });

export const useCategories = () =>
  useQuery({
    queryKey: productKeys.categories,
    queryFn: categoryApi.list,
    staleTime: 10 * 60_000, // categories rarely change
  });

/** Options for the filter sidebar. Page, sort and limit don't change the options, so they're left out. */
export const useFilterOptions = (params: ProductListParams) => {
  const { page: _page, limit: _limit, sort: _sort, ...filters } = params;
  return useQuery({
    queryKey: productKeys.filters(filters),
    queryFn: () => productApi.filterOptions(filters),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
};

/** Live suggestions for the header search, fetched 250 ms after the user stops typing */
export const useSearchSuggestions = (query: string) => {
  const term = useDebouncedValue(query.trim(), 250);
  const enabled = term.length >= 2;
  const result = useQuery({
    queryKey: productKeys.suggestions(term.toLowerCase()),
    queryFn: ({ signal }) => productApi.suggestions(term, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
  return {
    // Hide old suggestions once the box is cleared below 2 characters
    data: query.trim().length >= 2 ? result.data : undefined,
    // Waiting for the debounce, or for the request
    isLoading: query.trim().length >= 2 && (query.trim() !== term || result.isFetching),
  };
};
