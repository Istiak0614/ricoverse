// client/src/lib/validations/track.ts — the Track my order form (CR-3)
import { z } from 'zod';
import { normalizeBdPhone } from './auth';

export const trackSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^RV-\d{6}-[A-Z0-9]{4}$/, 'Order numbers look like RV-261210-K7QF'),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter the phone number used for delivery')
    .refine((v) => normalizeBdPhone(v) !== null, 'Enter a Bangladeshi mobile number (01XXXXXXXXX)'),
});

export type TrackValues = z.infer<typeof trackSchema>;
