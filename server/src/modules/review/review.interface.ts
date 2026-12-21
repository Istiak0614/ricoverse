// server/src/modules/review/review.interface.ts
import type { Types } from 'mongoose';

export const REVIEW_FITS = ['small', 'true', 'large'] as const;
export type ReviewFit = (typeof REVIEW_FITS)[number];

export interface IReview {
  product: Types.ObjectId;
  user: Types.ObjectId;
  /** The delivered order that proves they bought it */
  order: Types.ObjectId;
  /** 1–5 */
  rating: number;
  title?: string;
  body: string;
  /** How it fits: runs small / true to size / runs large */
  fit?: ReviewFit;
  /** Shown publicly, e.g. "Nadia R." — never the full name, email or phone */
  authorName: string;
  /** Hidden by an admin (WEB-12): kept, but not shown or counted */
  isHidden: boolean;
  createdAt: Date;
  updatedAt: Date;
}
