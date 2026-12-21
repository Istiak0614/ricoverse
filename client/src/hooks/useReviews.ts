// client/src/hooks/useReviews.ts — product reviews (WEB-10)
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { reviewApi } from '@/api/account.api';
import { productKeys } from '@/hooks/useProducts';
import { selectStatus, useAuthStore } from '@/store/authStore';
import type { ReviewInput, ReviewSort } from '@/types/review';

export const reviewKeys = {
  all: (productId: string) => ['reviews', productId] as const,
  list: (productId: string, page: number, sort: ReviewSort) =>
    ['reviews', productId, 'list', page, sort] as const,
  mine: (productId: string) => ['reviews', productId, 'mine'] as const,
};

export const useProductReviews = (productId: string, page: number, sort: ReviewSort) => {
  // Signed in or out changes "isMine", so refetch when that changes
  const status = useAuthStore(selectStatus);
  return useQuery({
    queryKey: [...reviewKeys.list(productId, page, sort), status === 'authenticated'],
    queryFn: () => reviewApi.list(productId, page, sort),
    placeholderData: keepPreviousData,
    enabled: status !== 'idle' && status !== 'loading',
  });
};

export const useMyReview = (productId: string) => {
  const signedIn = useAuthStore(selectStatus) === 'authenticated';
  return useQuery({
    queryKey: reviewKeys.mine(productId),
    queryFn: () => reviewApi.mine(productId),
    enabled: signedIn,
  });
};

/** Create or edit (pass reviewId to edit). Refreshes the list and the product's stars. */
export const useSaveReview = (productId: string, slug: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, reviewId }: { input: ReviewInput; reviewId?: string }) =>
      reviewId ? reviewApi.update(reviewId, input) : reviewApi.create(productId, input),
    onSuccess: (_review, { reviewId }) => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all(productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(slug) });
      toast.success(reviewId ? 'Review updated' : 'Thanks for your review');
    },
  });
};

export const useDeleteReview = (productId: string, slug: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => reviewApi.remove(reviewId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all(productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(slug) });
      toast.success('Review deleted');
    },
  });
};
