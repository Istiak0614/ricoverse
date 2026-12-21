// client/src/api/account.api.ts — profile, password, reviews, coupons (WEB-9/10/11)
import { api } from '@/api/axios';
import type { ApiResponse, PaginationMeta } from '@/types/api';
import type { AppliedCoupon } from '@/types/coupon';
import type {
  MyReviewStatus,
  Review,
  ReviewInput,
  ReviewSort,
  ReviewSummary,
} from '@/types/review';
import type { AuthPayload, User } from '@/types/user';

export interface ProfileUpdateRequest {
  name?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
}

export const accountApi = {
  updateProfile: async (body: ProfileUpdateRequest) =>
    (await api.patch<ApiResponse<User>>('/users/me', body)).data.data,

  /** New tokens come back: this device stays signed in, others are signed out */
  changePassword: async (body: { currentPassword: string; newPassword: string }) =>
    (await api.patch<ApiResponse<AuthPayload>>('/users/me/password', body)).data.data,
};

export const reviewApi = {
  list: async (productId: string, page: number, sort: ReviewSort, limit = 5) => {
    const res = await api.get<
      ApiResponse<{ reviews: Review[]; summary: ReviewSummary }> & { meta: PaginationMeta }
    >(`/reviews/product/${productId}`, { params: { page, sort, limit } });
    return { ...res.data.data, meta: res.data.meta };
  },
  mine: async (productId: string) =>
    (await api.get<ApiResponse<MyReviewStatus>>(`/reviews/product/${productId}/mine`)).data.data,
  create: async (productId: string, input: ReviewInput) =>
    (await api.post<ApiResponse<Review>>('/reviews', { productId, ...input })).data.data,
  update: async (reviewId: string, input: ReviewInput) =>
    (await api.patch<ApiResponse<Review>>(`/reviews/${reviewId}`, input)).data.data,
  remove: async (reviewId: string) => {
    await api.delete(`/reviews/${reviewId}`);
  },
};

export const couponApi = {
  /** Checks the code against the saved bag */
  apply: async (code: string) =>
    (await api.post<ApiResponse<AppliedCoupon>>('/coupons/apply', { code })).data.data,
};
