// server/src/modules/review/review.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';
import { REVIEW_FITS } from './review.interface';

const fields = {
  rating: z.coerce
    .number({ error: 'Choose a rating' })
    .int('Choose a rating')
    .min(1, 'Choose a rating')
    .max(5, 'Choose a rating'),
  title: z.string().trim().max(80, 'Title must be at most 80 characters').optional(),
  body: z
    .string({ error: 'Write a few words about it' })
    .trim()
    .min(10, 'Write at least 10 characters')
    .max(1000, 'At most 1000 characters'),
  fit: z.enum(REVIEW_FITS).optional(),
};

export const ReviewValidation = {
  list: z.object({
    params: z.object({ productId: objectId('product id') }),
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(20).default(5),
      sort: z.enum(['newest', 'highest', 'lowest']).default('newest'),
    }),
  }),
  productParam: z.object({ params: z.object({ productId: objectId('product id') }) }),
  create: z.object({ body: z.object({ productId: objectId('product id'), ...fields }) }),
  update: z.object({
    params: z.object({ reviewId: objectId('review id') }),
    body: z
      .object({
        rating: fields.rating.optional(),
        title: fields.title,
        body: fields.body.optional(),
        fit: fields.fit,
      })
      .refine((b) => Object.values(b).some((v) => v !== undefined), {
        message: 'Nothing to update',
      }),
  }),
  reviewParam: z.object({ params: z.object({ reviewId: objectId('review id') }) }),
};

export type CreateReviewInput = z.infer<typeof ReviewValidation.create>['body'];
export type UpdateReviewInput = z.infer<typeof ReviewValidation.update>['body'];
