// client/src/lib/validations/checkout.ts
// Same address rules as server/src/modules/user/user.validation.ts.
import { z } from 'zod';
import { BD_DISTRICTS } from '@/lib/bdDistricts';
import { normalizeBdPhone } from './auth';

const text = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label.toLowerCase()}`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

export const addressSchema = z.object({
  label: z.enum(['Home', 'Office', 'Other']),
  fullName: text('Full name', 2, 60),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter a phone number for the courier')
    .refine((v) => normalizeBdPhone(v) !== null, 'Enter a Bangladeshi mobile number (01XXXXXXXXX)'),
  district: z.string().refine((v) => BD_DISTRICTS.includes(v), 'Choose a district'),
  area: text('Area', 2, 60),
  addressLine: text('Address', 5, 160),
});

export type AddressValues = z.infer<typeof addressSchema>;

export const emptyAddress: AddressValues = {
  label: 'Home',
  fullName: '',
  phone: '',
  district: '',
  area: '',
  addressLine: '',
};

/** The whole checkout form. With a saved address chosen, the new-address fields are not checked. */
export const checkoutSchema = z
  .object({
    addressId: z.string(), // a saved address id, or "new"
    // Only the shape here; the rules are checked below when a new address is used
    address: z.object({
      label: z.enum(['Home', 'Office', 'Other']),
      fullName: z.string(),
      phone: z.string(),
      district: z.string(),
      area: z.string(),
      addressLine: z.string(),
    }),
    saveAddress: z.boolean(),
    shippingMethod: z.enum(['standard', 'express']),
    paymentMethod: z.enum(['cod', 'sslcommerz']),
    note: z.string().trim().max(300, 'Note must be at most 300 characters'),
  })
  .superRefine((values, ctx) => {
    if (values.addressId !== 'new') return;
    const result = addressSchema.safeParse(values.address);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({ code: 'custom', message: issue.message, path: ['address', ...issue.path] });
      }
    }
  });

export type CheckoutValues = z.infer<typeof checkoutSchema>;
