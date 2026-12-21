// server/src/modules/review/review.model.ts
import { Schema, model } from 'mongoose';
import { REVIEW_FITS, type IReview } from './review.interface';

const reviewSchema = new Schema<IReview>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 80 },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    fit: { type: String, enum: REVIEW_FITS },
    authorName: { type: String, required: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// One review per customer per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ product: 1, isHidden: 1, createdAt: -1 });

export const Review = model<IReview>('Review', reviewSchema);
