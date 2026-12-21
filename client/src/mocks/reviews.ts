// client/src/mocks/reviews.ts — for /styleguide (shaped like GET /reviews/product/:id)
import type { Review, ReviewSummary } from '@/types/review';

export const mockReviews: Review[] = [
  {
    _id: 'r1',
    rating: 5,
    title: 'Beautiful linen, drapes well',
    body: 'The fabric is soft and breathable. Wore it to a wedding in Gulshan and got so many compliments.',
    fit: 'true',
    authorName: 'Tasnim A.',
    createdAt: '2026-12-02T10:00:00.000Z',
    edited: false,
    verified: true,
    isMine: false,
  },
  {
    _id: 'r2',
    rating: 4,
    body: 'Lovely colour, slightly longer than I expected. I am 5\'3" and wore it with heels.',
    fit: 'large',
    authorName: 'Nadia R.',
    createdAt: '2026-11-20T10:00:00.000Z',
    edited: true,
    verified: true,
    isMine: true,
  },
];

export const mockReviewSummary: ReviewSummary = {
  average: 4.5,
  count: 2,
  breakdown: { '5': 1, '4': 1, '3': 0, '2': 0, '1': 0 },
  fit: { small: 0, true: 1, large: 1 },
};
