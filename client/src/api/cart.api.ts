// client/src/api/cart.api.ts
// One function per endpoint in docs/api-contract.md → Cart / Wishlist.
// Every cart call returns the whole priced Cart.
import { api } from '@/api/axios';
import type { ApiResponse } from '@/types/api';
import type { Cart, CartLineKey } from '@/types/cart';
import type { ProductSummary } from '@/types/product';

export interface CartItemRequest extends CartLineKey {
  quantity: number;
}

const linePath = ({ productId, sku }: CartLineKey) =>
  `/cart/items/${productId}/${encodeURIComponent(sku)}`;

export const cartApi = {
  get: async () => (await api.get<ApiResponse<Cart>>('/cart')).data.data,

  addItem: async (item: CartItemRequest) =>
    (await api.post<ApiResponse<Cart>>('/cart/items', item)).data.data,

  updateItem: async ({ quantity, ...line }: CartItemRequest) =>
    (await api.patch<ApiResponse<Cart>>(linePath(line), { quantity })).data.data,

  removeItem: async (line: CartLineKey) =>
    (await api.delete<ApiResponse<Cart>>(linePath(line))).data.data,

  clear: async () => (await api.delete<ApiResponse<Cart>>('/cart')).data.data,

  /** After sign-in: move the guest bag into the account */
  merge: async (items: CartItemRequest[]) =>
    (await api.post<ApiResponse<Cart>>('/cart/merge', { items })).data.data,

  /** Price the guest bag (public, nothing saved) */
  quote: async (items: CartItemRequest[]) =>
    (await api.post<ApiResponse<Cart>>('/cart/quote', { items })).data.data,
};

export const wishlistApi = {
  get: async () =>
    (await api.get<ApiResponse<{ products: ProductSummary[]; productIds: string[] }>>('/wishlist'))
      .data.data,

  ids: async () =>
    (await api.get<ApiResponse<{ productIds: string[] }>>('/wishlist/ids')).data.data.productIds,

  add: async (productId: string) =>
    (await api.put<ApiResponse<{ productIds: string[] }>>(`/wishlist/${productId}`)).data.data
      .productIds,

  remove: async (productId: string) =>
    (await api.delete<ApiResponse<{ productIds: string[] }>>(`/wishlist/${productId}`)).data.data
      .productIds,
};
