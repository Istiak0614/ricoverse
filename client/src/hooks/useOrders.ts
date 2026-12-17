// client/src/hooks/useOrders.ts
// Checkout options, saved addresses, placing and tracking orders.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/axios';
import { addressApi, orderApi } from '@/api/order.api';
import { cartKeys } from '@/hooks/useCart';
import { EMPTY_CART } from '@/lib/cart';
import type { Order, PlaceOrderRequest } from '@/types/order';

export const orderKeys = {
  options: ['checkout-options'] as const,
  addresses: ['addresses'] as const,
  all: ['orders'] as const,
  list: (page: number) => ['orders', 'list', page] as const,
  detail: (orderNumber: string) => ['orders', 'detail', orderNumber] as const,
};

/** Delivery fees and payment methods — rarely change, so cached for 10 minutes */
export const useCheckoutOptions = () =>
  useQuery({
    queryKey: orderKeys.options,
    queryFn: orderApi.checkoutOptions,
    staleTime: 10 * 60_000,
  });

export const useAddresses = () =>
  useQuery({ queryKey: orderKeys.addresses, queryFn: addressApi.list });

/**
 * Place the order. On success the bag is emptied in the cache and the order is cached,
 * so the success page shows instantly. Errors are handled by the caller (they need
 * different reactions: CART_CHANGED, TOTAL_CHANGED…).
 */
export const usePlaceOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PlaceOrderRequest) => orderApi.place(body),
    onSuccess: (order, body) => {
      queryClient.setQueryData(orderKeys.detail(order.orderNumber), order);
      queryClient.setQueryData(cartKeys.mine, EMPTY_CART);
      void queryClient.invalidateQueries({ queryKey: orderKeys.all, exact: false });
      if (body.address && body.saveAddress) {
        void queryClient.invalidateQueries({ queryKey: orderKeys.addresses });
      }
    },
  });
};

export const useMyOrders = (page: number) =>
  useQuery({
    queryKey: orderKeys.list(page),
    queryFn: () => orderApi.myOrders(page),
    placeholderData: keepPreviousData,
  });

export const useMyOrder = (orderNumber: string | undefined) =>
  useQuery({
    queryKey: orderKeys.detail(orderNumber ?? ''),
    queryFn: () => orderApi.myOrder(orderNumber!),
    enabled: Boolean(orderNumber),
  });

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderNumber, reason }: { orderNumber: string; reason?: string }) =>
      orderApi.cancel(orderNumber, reason),
    onSuccess: (order: Order) => {
      queryClient.setQueryData(orderKeys.detail(order.orderNumber), order);
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      // Stock came back — product pages should show it
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(`Order ${order.orderNumber} cancelled`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};
