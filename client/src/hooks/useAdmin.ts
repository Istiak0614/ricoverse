// client/src/hooks/useAdmin.ts — back-office queries and actions (WEB-12)
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminApi, type AdminOrderParams, type AdminProductParams } from '@/api/admin.api';
import { getErrorMessage } from '@/api/axios';
import type { AdminOrder, CategoryInput, CouponInput, ProductInput } from '@/types/admin';
import type { OrderStatus } from '@/types/order';

export const adminKeys = {
  all: ['admin'] as const,
  stats: (days: number) => ['admin', 'stats', days] as const,
  orders: (p: AdminOrderParams) => ['admin', 'orders', p] as const,
  order: (n: string) => ['admin', 'order', n] as const,
  refunds: ['admin', 'refunds'] as const,
  products: (p: AdminProductParams) => ['admin', 'products', p] as const,
  product: (id: string) => ['admin', 'product', id] as const,
  categories: ['admin', 'categories'] as const,
  coupons: ['admin', 'coupons'] as const,
  users: (p: object) => ['admin', 'users', p] as const,
  reviews: (p: object) => ['admin', 'reviews', p] as const,
};

const onError = (error: unknown) => toast.error(getErrorMessage(error));

export const useAdminStats = (days: number) =>
  useQuery({
    queryKey: adminKeys.stats(days),
    queryFn: () => adminApi.stats(days),
    placeholderData: keepPreviousData,
  });

export const useAdminOrders = (p: AdminOrderParams) =>
  useQuery({
    queryKey: adminKeys.orders(p),
    queryFn: () => adminApi.orders(p),
    placeholderData: keepPreviousData,
  });

export const useAdminOrder = (n: string) =>
  useQuery({ queryKey: adminKeys.order(n), queryFn: () => adminApi.order(n) });

export const useRefundsToDo = () =>
  useQuery({ queryKey: adminKeys.refunds, queryFn: adminApi.refunds });

/** Status and payment changes; every answer is the updated order */
export const useAdminOrderActions = (orderNumber: string) => {
  const queryClient = useQueryClient();
  const done = (order: AdminOrder, message: string) => {
    queryClient.setQueryData(adminKeys.order(orderNumber), order);
    void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    void queryClient.invalidateQueries({ queryKey: adminKeys.refunds });
    toast.success(message);
  };
  const status = useMutation({
    mutationFn: ({ to, note }: { to: Exclude<OrderStatus, 'pending'>; note?: string }) =>
      adminApi.setStatus(orderNumber, to, note),
    onSuccess: (order, { to }) =>
      done(
        order,
        to === 'cancelled'
          ? 'Order cancelled — stock released'
          : `Order ${to === 'processing' ? 'is being prepared' : to}`,
      ),
  });
  const payment = useMutation({
    mutationFn: ({ to, note }: { to: 'paid' | 'refunded'; note?: string }) =>
      adminApi.setPayment(orderNumber, to, note),
    onSuccess: (order, { to }) => done(order, to === 'paid' ? 'Marked as paid' : 'Refund recorded'),
  });
  return { status, payment };
};

export const useAdminProducts = (p: AdminProductParams) =>
  useQuery({
    queryKey: adminKeys.products(p),
    queryFn: () => adminApi.products(p),
    placeholderData: keepPreviousData,
  });

export const useAdminProduct = (id: string | undefined) =>
  useQuery({
    queryKey: adminKeys.product(id ?? ''),
    queryFn: () => adminApi.product(id!),
    enabled: Boolean(id),
  });

/** Save, hide/show — also refreshes the shop's product lists */
export const useSaveProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: Partial<ProductInput> }) =>
      id ? adminApi.updateProduct(id, input) : adminApi.createProduct(input as ProductInput),
    onSuccess: (product) => {
      queryClient.setQueryData(adminKeys.product(product._id), product);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useAdminCategories = () =>
  useQuery({ queryKey: adminKeys.categories, queryFn: adminApi.categories });

export const useCategoryActions = () => {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: adminKeys.categories });
    void queryClient.invalidateQueries({ queryKey: ['categories'] });
  };
  return {
    save: useMutation({
      mutationFn: ({ id, input }: { id?: string; input: CategoryInput }) =>
        id ? adminApi.updateCategory(id, input) : adminApi.createCategory(input),
      onSuccess: (_c, { id }) => {
        refresh();
        toast.success(id ? 'Category updated' : 'Category added');
      },
      onError,
    }),
    remove: useMutation({
      mutationFn: (id: string) => adminApi.deleteCategory(id),
      onSuccess: () => {
        refresh();
        toast.success('Category deleted');
      },
      onError,
    }),
  };
};

export const useAdminCoupons = () =>
  useQuery({ queryKey: adminKeys.coupons, queryFn: adminApi.coupons });

export const useCouponActions = () => {
  const queryClient = useQueryClient();
  const refresh = () => void queryClient.invalidateQueries({ queryKey: adminKeys.coupons });
  return {
    save: useMutation({
      mutationFn: ({ id, input }: { id?: string; input: CouponInput }) =>
        id ? adminApi.updateCoupon(id, input) : adminApi.createCoupon(input),
      onSuccess: (_c, { id }) => {
        refresh();
        toast.success(id ? 'Coupon updated' : 'Coupon added');
      },
      onError,
    }),
    remove: useMutation({
      mutationFn: (id: string) => adminApi.deleteCoupon(id),
      onSuccess: () => {
        refresh();
        toast.success('Coupon removed');
      },
      onError,
    }),
  };
};

export const useAdminUsers = (p: { page: number; search?: string }) =>
  useQuery({
    queryKey: adminKeys.users(p),
    queryFn: () => adminApi.users(p),
    placeholderData: keepPreviousData,
  });

export const useAdminReviews = (p: { page: number; hidden?: boolean }) =>
  useQuery({
    queryKey: adminKeys.reviews(p),
    queryFn: () => adminApi.reviews(p),
    placeholderData: keepPreviousData,
  });

export const useSetReviewHidden = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isHidden }: { id: string; isHidden: boolean }) =>
      adminApi.setReviewHidden(id, isHidden),
    onSuccess: (r) => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      void queryClient.invalidateQueries({ queryKey: ['reviews'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(r.isHidden ? 'Review hidden' : 'Review visible again');
    },
    onError,
  });
};

// ── CR-3: delete / archive / restore / bulk ─────────────────────────────

/** Asked when the Delete box opens: how many orders contain it */
export const useDeleteCheck = (id: string | null) =>
  useQuery({
    queryKey: ['admin', 'delete-check', id],
    queryFn: () => adminApi.deleteCheck(id!),
    enabled: Boolean(id),
    staleTime: 0,
  });

const useRefreshProducts = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
    void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    void queryClient.invalidateQueries({ queryKey: ['products'] });
  };
};

export const useDeleteProduct = () => {
  const refresh = useRefreshProducts();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteProduct(id),
    onSuccess: ({ result, title }) => {
      refresh();
      toast.success(
        result === 'deleted' ? `${title} was deleted` : `${title} was archived (it has orders)`,
      );
    },
    onError,
  });
};

export const useRestoreProduct = () => {
  const refresh = useRefreshProducts();
  return useMutation({
    mutationFn: (id: string) => adminApi.restoreProduct(id),
    onSuccess: (p) => {
      refresh();
      toast.success(`${p.title} is back — hidden until you show it`);
    },
    onError,
  });
};

const BULK_DONE: Record<string, string> = {
  show: 'now in the shop',
  hide: 'hidden',
  archive: 'archived',
  restore: 'restored (hidden)',
};

export const useBulkProducts = () => {
  const refresh = useRefreshProducts();
  return useMutation({
    mutationFn: ({
      ids,
      action,
    }: {
      ids: string[];
      action: 'show' | 'hide' | 'archive' | 'restore';
    }) => adminApi.bulkProducts(ids, action),
    onSuccess: ({ action, changed, matched }) => {
      refresh();
      const skipped = matched - changed;
      toast.success(
        `${changed} product${changed === 1 ? '' : 's'} ${BULK_DONE[action]}` +
          (skipped > 0
            ? ` · ${skipped} already were${action === 'show' ? ' (or archived)' : ''}`
            : ''),
      );
    },
    onError,
  });
};
