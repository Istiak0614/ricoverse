// client/src/api/order.api.ts
// docs/api-contract.md → Addresses, Orders (WEB-7)
import { api } from '@/api/axios';
import type { Address, AddressInput } from '@/types/address';
import type { ApiResponse, PaginationMeta } from '@/types/api';
import type { CheckoutOptions, Order, OrderListItem, PlaceOrderRequest } from '@/types/order';

export const addressApi = {
  list: async () => (await api.get<ApiResponse<Address[]>>('/users/me/addresses')).data.data,

  add: async (input: AddressInput) =>
    (
      await api.post<ApiResponse<{ address: Address; addresses: Address[] }>>(
        '/users/me/addresses',
        input,
      )
    ).data.data,

  update: async (id: string, input: Partial<AddressInput>) =>
    (await api.patch<ApiResponse<Address[]>>(`/users/me/addresses/${id}`, input)).data.data,

  setDefault: async (id: string) =>
    (await api.patch<ApiResponse<Address[]>>(`/users/me/addresses/${id}/default`)).data.data,

  remove: async (id: string) =>
    (await api.delete<ApiResponse<Address[]>>(`/users/me/addresses/${id}`)).data.data,
};

export const orderApi = {
  checkoutOptions: async () =>
    (await api.get<ApiResponse<CheckoutOptions>>('/orders/checkout-options')).data.data,

  place: async (body: PlaceOrderRequest) =>
    (await api.post<ApiResponse<Order>>('/orders', body)).data.data,

  myOrders: async (page: number, limit = 10) => {
    const res = await api.get<ApiResponse<OrderListItem[]> & { meta: PaginationMeta }>(
      '/orders/my',
      {
        params: { page, limit },
      },
    );
    return { orders: res.data.data, meta: res.data.meta };
  },

  myOrder: async (orderNumber: string) =>
    (await api.get<ApiResponse<Order>>(`/orders/my/${orderNumber}`)).data.data,

  cancel: async (orderNumber: string, reason?: string) =>
    (await api.patch<ApiResponse<Order>>(`/orders/my/${orderNumber}/cancel`, { reason })).data.data,
};
