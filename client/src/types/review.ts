// client/src/types/review.ts — docs/api-contract.md → Reviews (WEB-10)
export type ReviewFit = 'small' | 'true' | 'large';
export type ReviewSort = 'newest' | 'highest' | 'lowest';

export interface Review {
  _id: string;
  rating: number;
  title?: string;
  body: string;
  fit?: ReviewFit;
  /** e.g. "Nadia R." */
  authorName: string;
  createdAt: string;
  edited: boolean;
  verified: boolean;
  isMine: boolean;
}

export interface ReviewSummary {
  average: number;
  count: number;
  breakdown: Record<'5' | '4' | '3' | '2' | '1', number>;
  fit: Record<ReviewFit, number>;
}

/** GET /reviews/product/:productId/mine */
export interface MyReviewStatus {
  canReview: boolean;
  reason: null | 'not_delivered' | 'already_reviewed';
  review: Review | null;
}

export interface ReviewInput {
  rating: number;
  title?: string;
  body: string;
  fit?: ReviewFit;
}
