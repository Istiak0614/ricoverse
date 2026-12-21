// client/src/components/reviews/ReviewCard.tsx
import { BadgeCheck } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { formatDate } from '@/lib/formatDate';
import { FIT_LABEL } from '@/lib/reviews';
import type { Review } from '@/types/review';

interface ReviewCardProps {
  review: Review;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ReviewCard({ review, onEdit, onDelete }: ReviewCardProps) {
  return (
    <article className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Rating value={review.rating} />
        <p className="font-mono text-xs text-muted">
          {formatDate(review.createdAt)}
          {review.edited && ' · edited'}
        </p>
      </div>
      {review.title && <h3 className="mt-3 font-display text-lg">{review.title}</h3>}
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
        {review.body}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className="font-medium">{review.isMine ? 'You' : review.authorName}</span>
        {review.verified && (
          <span className="flex items-center gap-1 text-success">
            <BadgeCheck className="size-3.5" aria-hidden="true" /> Verified buyer
          </span>
        )}
        {review.fit && <span className="text-muted">Fit: {FIT_LABEL[review.fit]}</span>}
      </p>
      {review.isMine && (onEdit || onDelete) && (
        <div className="mt-3 flex gap-4 text-sm">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="underline underline-offset-4 hover:text-bronze"
            >
              Edit your review
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="text-ink-soft underline underline-offset-4 hover:text-error"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
