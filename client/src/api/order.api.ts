// client/src/api/order.api.ts
// docs/api-contract.md → Addresses, Orders (WEB-7)
import { api } from '@/api/axios';
import type { Address, AddressInput } from '@/types/address';
import type { ApiResponse, PaginationMeta } from '@/types/api';
import type {
  CheckoutOptions,
  Order,
  OrderListItem,
  PlaceOrderRequest,
  PlacedOrder,
  TrackedOrder,
} from '@/types/order';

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
  /** Public tracking with order number + delivery phone (CR-3) */
  track: async (body: { orderNumber: string; phone: string }) =>
    (await api.post<ApiResponse<TrackedOrder>>('/orders/track', body)).data.data,

  checkoutOptions: async () =>
    (await api.get<ApiResponse<CheckoutOptions>>('/orders/checkout-options')).data.data,

  /** For online payment the answer also carries `gatewayUrl` (or `paymentError`) */
  place: async (body: PlaceOrderRequest) =>
    (await api.post<ApiResponse<PlacedOrder>>('/orders', body)).data.data,

  /** Unpaid online order → cash on delivery */
  switchToCod: async (orderNumber: string) =>
    (
      await api.patch<ApiResponse<Order>>(`/orders/my/${orderNumber}/payment-method`, {
        paymentMethod: 'cod',
      })
    ).data.data,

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

export const paymentApi = {
  /** Start (or retry) paying an order online → SSLCommerz page to send the browser to */
  start: async (orderNumber: string) =>
    (
      await api.post<ApiResponse<{ gatewayUrl: string; tranId: string }>>(
        '/payments/sslcommerz/init',
        {
          orderNumber,
        },
      )
    ).data.data,
};
