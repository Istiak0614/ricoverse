// client/src/components/admin/ReviewsModerationView.tsx
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { Rating } from '@/components/ui/Rating';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/formatDate';
import type { AdminReview } from '@/types/admin';
import { AdminPageHeader } from './AdminPageHeader';

interface ReviewsModerationViewProps {
  reviews: AdminReview[];
  isLoading?: boolean;
  filter: 'all' | 'visible' | 'hidden';
  onFilterChange: (f: 'all' | 'visible' | 'hidden') => void;
  onToggle: (review: AdminReview) => void;
  busyId?: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function ReviewsModerationView({
  reviews,
  isLoading,
  filter,
  onFilterChange,
  onToggle,
  busyId,
  page,
  totalPages,
  onPageChange,
}: ReviewsModerationViewProps) {
  return (
    <div>
      <AdminPageHeader
        title="Reviews"
        description="Reviews go live straight away (verified buyers only). Hide anything rude, off-topic or with personal details."
      />
      <div role="group" aria-label="Show" className="mb-4 flex gap-1">
        {(['all', 'visible', 'hidden'] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => onFilterChange(f)}
            className={cn(
              'px-3 py-1.5 text-sm capitalize',
              filter === f ? 'bg-ink text-paper' : 'bg-paper hover:bg-sand/60',
            )}
          >
            {f}
          </button>
        ))}
      </div>
      {isLoading ? (
        <p className="text-sm text-ink-soft">Loading…</p>
      ) : reviews.length === 0 ? (
        <p className="border border-line bg-paper p-10 text-center text-sm text-ink-soft">
          No reviews here.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li
              key={r._id}
              className={cn(
                'border border-line bg-paper p-5',
                r.isHidden && 'border-dashed bg-sand/40',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Rating value={r.rating} />
                  {r.isHidden && <Badge tone="cream">Hidden</Badge>}
                </div>
                <span className="text-xs text-muted">
                  {r.authorName} · {formatDate(r.createdAt)}
                </span>
              </div>
              {r.title && <p className="mt-2 font-medium">{r.title}</p>}
              <p className="mt-1 text-sm whitespace-pre-line text-ink-soft">{r.body}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                {r.product ? (
                  <Link
                    to={`/product/${r.product.slug}#reviews`}
                    target="_blank"
                    className="text-xs underline underline-offset-4"
                  >
                    {r.product.title}
                  </Link>
                ) : (
                  <span className="text-xs text-muted">Product removed</span>
                )}
                <button
                  type="button"
                  onClick={() => onToggle(r)}
                  disabled={busyId === r._id}
                  className="underline underline-offset-4 hover:text-bronze disabled:opacity-50"
                >
                  {r.isHidden ? 'Show again' : 'Hide review'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          className="mt-6"
        />
      )}
    </div>
  );
}
