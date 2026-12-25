// client/src/api/admin.api.ts — back office (docs/api-contract.md → Admin, WEB-12)
import { api } from '@/api/axios';
import type {
  AdminCategory,
  AdminCoupon,
  AdminOrder,
  AdminOrderRow,
  AdminProduct,
  AdminProductRow,
  AdminReview,
  AdminStats,
  AdminUserRow,
  CategoryInput,
  CouponInput,
  DeleteCheck,
  ProductInput,
  RefundToDo,
} from '@/types/admin';
import type { ApiResponse, PaginationMeta } from '@/types/api';
import type { OrderStatus } from '@/types/order';

type Paged<T> = { rows: T[]; meta: PaginationMeta };
const paged = async <T>(url: string, params: object): Promise<Paged<T>> => {
  const res = await api.get<ApiResponse<T[]> & { meta: PaginationMeta }>(url, { params });
  return { rows: res.data.data, meta: res.data.meta };
};
const data = <T>(p: Promise<{ data: ApiResponse<T> }>) => p.then((r) => r.data.data);
/** Drop empty filters so the URL stays clean */
const clean = (o: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== false),
  );

export interface AdminOrderParams {
  page: number;
  search?: string;
  status?: OrderStatus;
}
export interface AdminProductParams {
  page: number;
  search?: string;
  status?: 'active' | 'hidden' | 'all' | 'archived';
  category?: string;
  lowStock?: boolean;
}

export const adminApi = {
  stats: (days: number) =>
    data(api.get<ApiResponse<AdminStats>>('/admin/stats', { params: { days } })),

  orders: (p: AdminOrderParams) => paged<AdminOrderRow>('/admin/orders', clean({ ...p })),
  order: (orderNumber: string) =>
    data(api.get<ApiResponse<AdminOrder>>(`/admin/orders/${orderNumber}`)),
  setStatus: (orderNumber: string, status: Exclude<OrderStatus, 'pending'>, note?: string) =>
    data(
      api.patch<ApiResponse<AdminOrder>>(`/admin/orders/${orderNumber}/status`, { status, note }),
    ),
  setPayment: (orderNumber: string, paymentStatus: 'paid' | 'refunded', note?: string) =>
    data(
      api.patch<ApiResponse<AdminOrder>>(`/admin/orders/${orderNumber}/payment`, {
        paymentStatus,
        note,
      }),
    ),
  refunds: () => data(api.get<ApiResponse<RefundToDo[]>>('/admin/refunds')),

  products: (p: AdminProductParams) => paged<AdminProductRow>('/admin/products', clean({ ...p })),
  product: (id: string) => data(api.get<ApiResponse<AdminProduct>>(`/admin/products/${id}`)),
  createProduct: (input: ProductInput) =>
    data(api.post<ApiResponse<AdminProduct>>('/products', input)),
  updateProduct: (id: string, input: Partial<ProductInput>) =>
    data(api.patch<ApiResponse<AdminProduct>>(`/products/${id}`, input)),
  /** Photos → Cloudinary URLs (503 if Cloudinary isn't set up in server/.env) */
  /** What Delete will do: delete for good, or archive because orders include it (CR-3) */
  deleteCheck: (id: string) =>
    data(api.get<ApiResponse<DeleteCheck>>(`/products/${id}/delete-check`)),
  deleteProduct: (id: string) =>
    data(
      api.delete<ApiResponse<{ result: 'deleted' | 'archived'; title: string }>>(`/products/${id}`),
    ),
  restoreProduct: (id: string) =>
    data(api.post<ApiResponse<AdminProduct>>(`/products/${id}/restore`)),
  bulkProducts: (ids: string[], action: 'show' | 'hide' | 'archive' | 'restore') =>
    data(
      api.patch<ApiResponse<{ action: string; matched: number; changed: number }>>(
        '/admin/products/bulk',
        { ids, action },
      ),
    ),
  uploadImages: async (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    const res = await api.post<ApiResponse<{ url: string }[]>>('/uploads/images', form);
    return res.data.data.map((i) => i.url);
  },

  categories: () => data(api.get<ApiResponse<AdminCategory[]>>('/admin/categories')),
  createCategory: (input: CategoryInput) =>
    data(api.post<ApiResponse<AdminCategory>>('/categories', input)),
  updateCategory: (id: string, input: CategoryInput) =>
    data(api.patch<ApiResponse<AdminCategory>>(`/categories/${id}`, input)),
  deleteCategory: (id: string) => api.delete(`/categories/${id}`),

  coupons: () => data(api.get<ApiResponse<AdminCoupon[]>>('/coupons')),
  createCoupon: (input: CouponInput) => data(api.post<ApiResponse<AdminCoupon>>('/coupons', input)),
  updateCoupon: (id: string, input: CouponInput) =>
    data(api.patch<ApiResponse<AdminCoupon>>(`/coupons/${id}`, input)),
  deleteCoupon: (id: string) => api.delete(`/coupons/${id}`),

  users: (p: { page: number; search?: string }) =>
    paged<AdminUserRow>('/admin/users', clean({ ...p })),

  reviews: (p: { page: number; hidden?: boolean }) =>
    paged<AdminReview>(
      '/admin/reviews',
      clean({ ...p, hidden: p.hidden === undefined ? undefined : String(p.hidden) }),
    ),
  setReviewHidden: (id: string, isHidden: boolean) =>
    data(api.patch<ApiResponse<AdminReview>>(`/admin/reviews/${id}`, { isHidden })),
};
