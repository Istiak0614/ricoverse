// server/src/modules/cart/cart.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';
import { MAX_CART_LINES, MAX_QTY_PER_LINE } from './cart.constant';

const sku = z
  .string({ error: 'SKU is required' })
  .trim()
  .min(1, 'SKU is required')
  .max(40)
  .transform((v) => v.toUpperCase());

const quantity = z.coerce
  .number({ error: 'Quantity must be a number' })
  .int('Quantity must be a whole number')
  .min(1, 'Quantity must be at least 1')
  .max(MAX_QTY_PER_LINE, `You can add up to ${MAX_QTY_PER_LINE} of each item`);

const lineParams = z.object({ productId: objectId('product id'), sku });

const item = z.object({ productId: objectId('product id'), sku, quantity });

// Guest bags can hold anything (old/invalid lines); the server skips what it can't use.
const guestItems = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        sku: z.string().max(40),
        quantity: z.coerce.number().int().min(1).catch(1),
      }),
    )
    .max(MAX_CART_LINES, `A bag can hold up to ${MAX_CART_LINES} different items`),
});

export const CartValidation = {
  addItem: z.object({ body: item.extend({ quantity: quantity.default(1) }) }),
  updateItem: z.object({ params: lineParams, body: z.object({ quantity }) }),
  removeItem: z.object({ params: lineParams }),
  guestItems: z.object({ body: guestItems }),
};

export type AddCartItemInput = z.infer<typeof CartValidation.addItem>['body'];
export type GuestItemsInput = z.infer<typeof guestItems>;
