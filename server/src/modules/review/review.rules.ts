// server/src/modules/review/review.rules.ts
// Pure helpers (no database) — unit-tested in review.rules.test.ts
import type { ReviewFit } from './review.interface';

export interface ReviewSummary {
  /** 0 when there are no reviews; otherwise one decimal, e.g. 4.3 */
  average: number;
  count: number;
  /** How many reviews gave 5, 4, 3, 2 and 1 stars */
  breakdown: Record<'5' | '4' | '3' | '2' | '1', number>;
  /** How many said it runs small / true to size / runs large */
  fit: Record<ReviewFit, number>;
}

export const summarize = (reviews: { rating: number; fit?: ReviewFit | null }[]): ReviewSummary => {
  const breakdown = { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 };
  const fit = { small: 0, true: 0, large: 0 };
  let total = 0;
  for (const r of reviews) {
    breakdown[String(r.rating) as keyof typeof breakdown]++;
    if (r.fit) fit[r.fit]++;
    total += r.rating;
  }
  const count = reviews.length;
  return { average: count ? Math.round((total / count) * 10) / 10 : 0, count, breakdown, fit };
};

/** "Nadia Rahman" → "Nadia R."; no name → "Verified buyer" */
export const publicAuthorName = (name?: string | null) => {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Verified buyer';
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
};
