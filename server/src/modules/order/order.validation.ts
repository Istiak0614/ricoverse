// server/src/modules/order/order.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';
import { couponCode } from '../coupon/coupon.validation';
import { addressInput } from '../user/user.validation';
import { MAX_ORDER_NOTE, PAYMENT_METHODS, SHIPPING_METHODS } from './order.constant';

const orderNumberParam = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^RV-\d{6}-[A-Z0-9]{4}$/, 'Invalid order number'),
});

/** Track an order without signing in (CR-3): the order number plus the delivery phone */
const track = z.object({
  body: z.object({
    orderNumber: orderNumberParam.shape.orderNumber,
    phone: z.string().trim().min(6, 'Enter the phone number used for delivery').max(20),
  }),
});

const createOrder = z
  .object({
    /** A new random id per visit to the checkout page (crypto.randomUUID()) */
    checkoutId: z.uuid('Invalid checkout id'),
    /** Either a saved address… */
    addressId: objectId('address id').optional(),
    /** …or a new one typed at checkout */
    address: addressInput.optional(),
    /** Save the new address to the account for next time */
    saveAddress: z.boolean().default(true),
    shippingMethod: z.enum(SHIPPING_METHODS, { error: 'Choose a delivery method' }),
    paymentMethod: z.enum(PAYMENT_METHODS, { error: 'Choose a payment method' }),
    note: z
      .string()
      .trim()
      .max(MAX_ORDER_NOTE, `Note must be at most ${MAX_ORDER_NOTE} characters`)
      .optional(),
    /** Promo code applied at checkout (WEB-11) */
    couponCode: couponCode.optional(),
    /** The total the customer saw. If the server's total differs, the order is not placed. */
    expectedTotal: z.number().int().nonnegative(),
  })
  .refine((b) => Boolean(b.addressId) !== Boolean(b.address), {
    message: 'Choose a saved address or enter a new one',
    path: ['address'],
  });

export type CreateOrderInput = z.infer<typeof createOrder>;

export const OrderValidation = {
  createOrder: z.object({ body: createOrder }),
  myOrders: z.object({
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10),
    }),
  }),
  orderNumber: z.object({ params: orderNumberParam }),
  track,
  paymentMethod: z.object({
    params: orderNumberParam,
    body: z.object({ paymentMethod: z.literal('cod', 'Only cash on delivery can be chosen here') }),
  }),
  cancel: z.object({
    params: orderNumberParam,
    body: z.object({ reason: z.string().trim().max(200).optional() }).default({}),
  }),
};
