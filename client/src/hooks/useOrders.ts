// client/src/hooks/useOrders.ts
// Checkout options, saved addresses, placing and tracking orders.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/axios';
import { addressApi, orderApi, paymentApi } from '@/api/order.api';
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
    onSuccess: ({ gatewayUrl: _url, paymentError: _err, ...order }, body) => {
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

export const useMyOrder = (
  orderNumber: string | undefined,
  /** e.g. poll every 2 s while a payment is being confirmed */
  refetchInterval?: number | false | ((query: { state: { data?: Order } }) => number | false),
) =>
  useQuery({
    queryKey: orderKeys.detail(orderNumber ?? ''),
    queryFn: () => orderApi.myOrder(orderNumber!),
    enabled: Boolean(orderNumber),
    refetchInterval,
  });

/** Pay an order online: asks the API for an SSLCommerz page and goes there */
export const useStartPayment = () =>
  useMutation({
    mutationFn: (orderNumber: string) => paymentApi.start(orderNumber),
    onSuccess: ({ gatewayUrl }) => window.location.assign(gatewayUrl),
  });

export const useSwitchToCod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderNumber: string) => orderApi.switchToCod(orderNumber),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.orderNumber), order);
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      toast.success('Done — you will pay in cash on delivery');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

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
