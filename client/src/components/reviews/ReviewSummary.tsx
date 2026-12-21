// client/src/components/reviews/ReviewSummary.tsx
// Average, star bars and "how it fits".
import { Rating } from '@/components/ui/Rating';
import { FIT_LABEL } from '@/lib/reviews';
import type { ReviewSummary as Summary } from '@/types/review';

export function ReviewSummary({ summary }: { summary: Summary }) {
  const fitTotal = summary.fit.small + summary.fit.true + summary.fit.large;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-5xl">{summary.average.toFixed(1)}</p>
        <Rating value={summary.average} className="mt-2" />
        <p className="mt-1 text-xs text-muted">
          From {summary.count} verified {summary.count === 1 ? 'buyer' : 'buyers'}
        </p>
      </div>

      <dl className="space-y-1.5">
        {(['5', '4', '3', '2', '1'] as const).map((stars) => {
          const n = summary.breakdown[stars];
          const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
          return (
            <div
              key={stars}
              className="grid grid-cols-[3.5rem_1fr_2rem] items-center gap-3 text-xs"
            >
              <dt className="text-ink-soft">{stars} stars</dt>
              <dd className="h-1.5 bg-sand" aria-hidden="true">
                <div className="h-full bg-bronze" style={{ width: `${pct}%` }} />
              </dd>
              <dd className="text-right font-mono text-muted">
                {n}
                <span className="sr-only"> {n === 1 ? 'review' : 'reviews'}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      {fitTotal > 0 && (
        <div>
          <p className="mb-2 font-mono text-eyebrow text-ink-soft uppercase">How it fits</p>
          <dl className="space-y-1 text-xs">
            {(['small', 'true', 'large'] as const).map((f) => (
              <div key={f} className="flex justify-between">
                <dt className="text-ink-soft">{FIT_LABEL[f]}</dt>
                <dd className="font-mono">{Math.round((summary.fit[f] / fitTotal) * 100)}%</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
