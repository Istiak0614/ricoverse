// server/src/modules/payment/payment.validation.ts
import { z } from 'zod';

export const PaymentValidation = {
  init: z.object({
    body: z.object({
      orderNumber: z
        .string({ error: 'Order number is required' })
        .trim()
        .toUpperCase()
        .regex(/^RV-\d{6}-[A-Z0-9]{4}$/, 'Invalid order number'),
    }),
  }),
};
