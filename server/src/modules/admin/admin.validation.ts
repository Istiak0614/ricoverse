// server/src/modules/admin/admin.validation.ts
import { z } from 'zod';
import { objectId, queryBoolean } from '../../utils/zod';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '../order/order.constant';

const page = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};
const search = z.string().trim().max(80).optional();
const orderNumber = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^RV-\d{6}-[A-Z0-9]{4}$/, 'Invalid order number'),
});

export const AdminValidation = {
  stats: z.object({
    query: z.object({
      days: z.coerce
        .number()
        .int()
        .refine((d) => [7, 30, 90].includes(d), 'Use 7, 30 or 90')
        .default(30),
    }),
  }),
  orders: z.object({
    query: z.object({
      ...page,
      search,
      status: z.enum(ORDER_STATUSES).optional(),
      paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
      paymentMethod: z.enum(PAYMENT_METHODS).optional(),
    }),
  }),
  orderNumber: z.object({ params: orderNumber }),
  orderStatus: z.object({
    params: orderNumber,
    body: z.object({
      status: z.enum(['processing', 'shipped', 'delivered', 'cancelled']),
      note: z.string().trim().max(300).optional(),
    }),
  }),
  orderPayment: z.object({
    params: orderNumber,
    body: z.object({
      paymentStatus: z.enum(['paid', 'refunded']),
      note: z.string().trim().max(300).optional(),
    }),
  }),
  products: z.object({
    query: z.object({
      ...page,
      search,
      category: objectId('category').optional(),
      status: z.enum(['active', 'hidden', 'all']).default('all'),
      lowStock: queryBoolean.optional(),
    }),
  }),
  productId: z.object({ params: z.object({ id: objectId('product id') }) }),
  users: z.object({
    query: z.object({ ...page, search, role: z.enum(['customer', 'admin']).optional() }),
  }),
  reviews: z.object({ query: z.object({ ...page, hidden: queryBoolean.optional() }) }),
  reviewVisibility: z.object({
    params: z.object({ reviewId: objectId('review id') }),
    body: z.object({ isHidden: z.boolean() }),
  }),
};

export const parseQuery = <T extends z.ZodTypeAny>(
  schema: z.ZodObject<{ query: T }>,
  query: unknown,
) => schema.shape.query.parse(query) as z.infer<T>;
