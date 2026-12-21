// client/src/components/reviews/ProductReviews.tsx
// Connected reviews section for the product page (data + actions around ReviewsSection).
// Opens the form straight away for "Write a review" links (?review=1#reviews) from an order.
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { useDeleteReview, useMyReview, useProductReviews, useSaveReview } from '@/hooks/useReviews';
import { selectStatus, useAuthStore } from '@/store/authStore';
import type { ReviewSort } from '@/types/review';
import { ReviewsSection } from './ReviewsSection';

export function ProductReviews({ productId, slug }: { productId: string; slug: string }) {
  const location = useLocation();
  const [params] = useSearchParams();
  const signedIn = useAuthStore(selectStatus) === 'authenticated';
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [wantForm, setWantForm] = useState(params.get('review') === '1');

  const list = useProductReviews(productId, page, sort);
  const mine = useMyReview(productId);
  const save = useSaveReview(productId, slug);
  const remove = useDeleteReview(productId, slug);

  const status = signedIn ? (mine.data ?? null) : null;
  // The form only opens for someone who may write or edit
  const formOpen = wantForm && Boolean(status && (status.canReview || status.review));

  return (
    <ReviewsSection
      summary={list.data?.summary}
      reviews={list.data?.reviews ?? []}
      isLoading={list.isPending}
      sort={sort}
      onSortChange={(s) => {
        setSort(s);
        setPage(1);
      }}
      page={page}
      totalPages={list.data?.meta.totalPage ?? 1}
      onPageChange={setPage}
      mine={signedIn ? (mine.data ?? { canReview: false, reason: null, review: null }) : null}
      signInState={{ from: { ...location, hash: '#reviews' } }}
      formOpen={formOpen}
      onOpenForm={() => {
        save.reset();
        setWantForm(true);
      }}
      onCloseForm={() => setWantForm(false)}
      onSubmit={(input) =>
        save.mutate(
          { input, reviewId: status?.review?._id },
          { onSuccess: () => setWantForm(false) },
        )
      }
      onDelete={() => status?.review && remove.mutate(status.review._id)}
      isSubmitting={save.isPending}
      formError={save.error ? getErrorMessage(save.error) : null}
    />
  );
}
