// server/src/modules/review/review.service.ts
// Verified-buyer reviews (WEB-10). Only someone with a DELIVERED order containing the product
// can review it, once. The product's ratingAvg / ratingCount are recalculated from visible reviews.
import { Types } from 'mongoose';
import { AppError } from '../../utils/AppError';
import { Order } from '../order/order.model';
import { Product } from '../product/product.model';
import { User } from '../user/user.model';
import type { IReview } from './review.interface';
import { Review } from './review.model';
import { publicAuthorName, summarize } from './review.rules';
import type { CreateReviewInput, UpdateReviewInput } from './review.validation';

const PUBLIC_FIELDS = 'rating title body fit authorName createdAt updatedAt user';
const SORTS = {
  newest: { createdAt: -1 },
  highest: { rating: -1, createdAt: -1 },
  lowest: { rating: 1, createdAt: -1 },
} as const;

/** Recalculate the stars shown on product cards */
const refreshProductRating = async (productId: Types.ObjectId | string) => {
  const ratings = await Review.find({ product: productId, isHidden: false })
    .select('rating')
    .lean();
  const { average, count } = summarize(ratings);
  await Product.updateOne(
    { _id: productId },
    { $set: { ratingAvg: average, ratingCount: count } },
    { timestamps: false },
  );
};

const toPublic = (
  r: Pick<
    IReview,
    'rating' | 'title' | 'body' | 'fit' | 'authorName' | 'createdAt' | 'updatedAt' | 'user'
  > & { _id: unknown },
  viewerId?: string,
) => ({
  _id: String(r._id),
  rating: r.rating,
  title: r.title,
  body: r.body,
  fit: r.fit,
  authorName: r.authorName,
  createdAt: r.createdAt,
  edited: r.updatedAt.getTime() - r.createdAt.getTime() > 60_000,
  verified: true, // every review comes from a delivered order
  isMine: viewerId ? String(r.user) === viewerId : false,
});

const listForProduct = async (
  productId: string,
  { page, limit, sort }: { page: number; limit: number; sort: keyof typeof SORTS },
  viewerId?: string,
) => {
  const filter = { product: productId, isHidden: false };
  const [reviews, all] = await Promise.all([
    Review.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .select(PUBLIC_FIELDS)
      .lean(),
    Review.find(filter).select('rating fit').lean(),
  ]);
  const summary = summarize(all);
  return {
    data: { reviews: reviews.map((r) => toPublic(r, viewerId)), summary },
    meta: { page, limit, total: summary.count, totalPage: Math.ceil(summary.count / limit) },
  };
};

/** The delivered order that lets this customer review this product (newest first) */
const findQualifyingOrder = (userId: string, productId: string) =>
  Order.findOne({ user: userId, orderStatus: 'delivered', 'items.product': productId })
    .sort({ createdAt: -1 })
    .select('_id')
    .lean();

/** For the product page: can I review this, and have I already? */
const getMine = async (userId: string, productId: string) => {
  const review = await Review.findOne({ product: productId, user: userId }).lean();
  if (review)
    return {
      canReview: false,
      reason: 'already_reviewed' as const,
      review: toPublic(review, userId),
    };
  const order = await findQualifyingOrder(userId, productId);
  return order
    ? { canReview: true, reason: null, review: null }
    : { canReview: false, reason: 'not_delivered' as const, review: null };
};

const create = async (userId: string, input: CreateReviewInput) => {
  if (!(await Product.exists({ _id: input.productId, isActive: true }))) {
    throw new AppError(404, 'Product not found');
  }
  const order = await findQualifyingOrder(userId, input.productId);
  if (!order) {
    throw new AppError(
      403,
      'You can review pieces once they have been delivered to you.',
      'NOT_VERIFIED',
    );
  }
  const user = await User.findById(userId).select('name').lean();
  try {
    const review = await Review.create({
      product: input.productId,
      user: userId,
      order: order._id,
      rating: input.rating,
      title: input.title || undefined,
      body: input.body,
      fit: input.fit,
      authorName: publicAuthorName(user?.name),
    });
    await refreshProductRating(input.productId);
    return toPublic(review, userId);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new AppError(
        409,
        'You have already reviewed this piece. You can edit your review instead.',
        'ALREADY_REVIEWED',
      );
    }
    throw error;
  }
};

const update = async (userId: string, reviewId: string, input: UpdateReviewInput) => {
  const review = await Review.findOne({ _id: reviewId, user: userId });
  if (!review) throw new AppError(404, 'Review not found');
  if (input.rating !== undefined) review.rating = input.rating;
  if (input.title !== undefined) review.title = input.title || undefined;
  if (input.body !== undefined) review.body = input.body;
  if (input.fit !== undefined) review.fit = input.fit;
  await review.save();
  await refreshProductRating(review.product);
  return toPublic(review, userId);
};

const remove = async (userId: string, reviewId: string) => {
  const review = await Review.findOneAndDelete({ _id: reviewId, user: userId });
  if (review) await refreshProductRating(review.product);
};

export const ReviewService = {
  listForProduct,
  getMine,
  create,
  update,
  remove,
  refreshProductRating,
};
