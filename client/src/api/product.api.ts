// client/src/api/product.api.ts
// One function per endpoint in docs/api-contract.md → Categories / Products
import { api } from '@/api/axios';
import type { ApiResponse, PaginationMeta } from '@/types/api';
import type {
  Category,
  FilterOptions,
  Product,
  ProductListParams,
  ProductSummary,
  SearchSuggestions,
} from '@/types/product';

/** Drop empty values so the URL stays clean: { sale: undefined, page: 1 } → ?page=1 */
const cleanParams = (params: ProductListParams) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== '' && value !== false,
    ),
  );

export const productApi = {
  list: async (params: ProductListParams) => {
    const res = await api.get<ApiResponse<ProductSummary[]>>('/products', {
      params: cleanParams(params),
    });
    return { products: res.data.data, meta: res.data.meta as PaginationMeta };
  },

  /** Sidebar options + counts for the same filters (GET /products/filters) */
  filterOptions: async (params: ProductListParams) => {
    const res = await api.get<ApiResponse<FilterOptions>>('/products/filters', {
      params: cleanParams(params),
    });
    return res.data.data;
  },

  /** Live search box (GET /products/suggestions?q=) */
  suggestions: async (q: string, signal?: AbortSignal) => {
    const res = await api.get<ApiResponse<SearchSuggestions>>('/products/suggestions', {
      params: { q },
      signal, // React Query cancels the request if the user keeps typing
    });
    return res.data.data;
  },

  getBySlug: async (slug: string) => {
    const res = await api.get<ApiResponse<Product>>(`/products/${encodeURIComponent(slug)}`);
    return res.data.data;
  },

  getRelated: async (slug: string) => {
    const res = await api.get<ApiResponse<ProductSummary[]>>(
      `/products/${encodeURIComponent(slug)}/related`,
    );
    return res.data.data;
  },
};

export const categoryApi = {
  list: async () => {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data.data;
  },
};
