// client/src/hooks/useProducts.ts
// React Query hooks for the catalogue. Components never call productApi directly.
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { categoryApi, productApi } from '@/api/product.api';
import type { ProductListParams } from '@/types/product';

/** Query keys in one place, so later modules can invalidate them (e.g. after an admin edit) */
export const productKeys = {
  all: ['products'] as const,
  list: (params: ProductListParams) => ['products', 'list', params] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
  related: (slug: string) => ['products', 'related', slug] as const,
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
