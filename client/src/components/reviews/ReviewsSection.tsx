// client/src/components/reviews/ReviewsSection.tsx
// Product page reviews: summary, list, sort, pages, and the "write a review" area.
// Props only — data and actions come from ProductPage (WEB-10).
import { Link } from 'react-router';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import type {
  MyReviewStatus,
  Review,
  ReviewInput,
  ReviewSort,
  ReviewSummary as Summary,
} from '@/types/review';
import { ReviewCard } from './ReviewCard';
import { ReviewForm } from './ReviewForm';
import { ReviewSummary } from './ReviewSummary';

export interface ReviewsSectionProps {
  summary?: Summary;
  reviews: Review[];
  isLoading?: boolean;
  sort: ReviewSort;
  onSortChange: (sort: ReviewSort) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** null = signed out */
  mine: MyReviewStatus | null;
  /** Where "Sign in to review" goes back to */
  signInState?: unknown;
  formOpen: boolean;
  onOpenForm: () => void;
  onCloseForm: () => void;
  onSubmit: (input: ReviewInput) => void;
  onDelete: () => void;
  isSubmitting?: boolean;
  formError?: string | null;
}

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
];

export function ReviewsSection({
  summary,
  reviews,
  isLoading,
  sort,
  onSortChange,
  page,
  totalPages,
  onPageChange,
  mine,
  signInState,
  formOpen,
  onOpenForm,
  onCloseForm,
  onSubmit,
  onDelete,
  isSubmitting,
  formError,
}: ReviewsSectionProps) {
  const count = summary?.count ?? 0;

  const writeArea = formOpen ? (
    <ReviewForm
      initial={mine?.review}
      onSubmit={onSubmit}
      onCancel={onCloseForm}
      isSubmitting={isSubmitting}
      serverError={formError}
    />
  ) : mine === null ? (
    <p className="text-sm text-ink-soft">
      Bought this?{' '}
      <Link to="/login" state={signInState} className="text-ink underline underline-offset-4">
        Sign in
      </Link>{' '}
      to review it.
    </p>
  ) : mine.canReview ? (
    <button
      type="button"
      onClick={onOpenForm}
      className="inline-flex h-11 items-center border border-ink px-6 font-mono text-sm tracking-[0.12em] uppercase hover:bg-ink hover:text-paper"
    >
      Write a review
    </button>
  ) : mine.reason === 'not_delivered' ? (
    <p className="text-sm text-ink-soft">
      Reviews come from verified buyers — you can review this piece once it's been delivered to you.
    </p>
  ) : null;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mt-20 scroll-mt-28 border-t border-line pt-12"
    >
      <p className="eyebrow">Verified buyers</p>
      <h2 id="reviews-heading" className="mt-2 text-3xl">
        Reviews {count > 0 && <span className="font-mono text-base text-muted">({count})</span>}
      </h2>

      {isLoading ? (
        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr]" aria-busy="true">
          <Skeleton className="h-48" />
          <div className="space-y-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </div>
      ) : count === 0 ? (
        <div className="mt-6 max-w-2xl space-y-6">
          <p className="text-ink-soft">No reviews yet.</p>
          {writeArea}
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
          {summary && <ReviewSummary summary={summary} />}
          <div>
            <div className="mb-2">{writeArea}</div>
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <p className="text-sm text-ink-soft">
                Showing {reviews.length} of {count}
              </p>
              <div className="w-48">
                <Select
                  label="Sort reviews"
                  value={sort}
                  onChange={(e) => onSortChange(e.target.value as ReviewSort)}
                  options={SORTS}
                />
              </div>
            </div>
            <div className="divide-y divide-line">
              {reviews.map((r) => (
                <ReviewCard
                  key={r._id}
                  review={r}
                  onEdit={r.isMine && !formOpen ? onOpenForm : undefined}
                  onDelete={r.isMine ? onDelete : undefined}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={onPageChange}
                className="mt-6"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
