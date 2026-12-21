// server/src/modules/user/user.validation.ts
import { z } from 'zod';
import { BD_DISTRICTS } from '../../constants/bdDistricts';
import { normalizeBdPhone } from '../../utils/phone';
import { objectId } from '../../utils/zod';
import { ADDRESS_LABELS } from './user.constant';

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const addressFields = z.object({
  label: z.enum(ADDRESS_LABELS),
  fullName: text('Full name', 2, 60),
  phone: z.string({ error: 'Phone number is required' }).transform((v, ctx) => {
    const phone = normalizeBdPhone(v);
    if (!phone) {
      ctx.addIssue({ code: 'custom', message: 'Enter a Bangladeshi mobile number (01XXXXXXXXX)' });
      return z.NEVER;
    }
    return phone;
  }),
  district: z.enum(BD_DISTRICTS as [string, ...string[]], { error: 'Choose a district' }),
  area: text('Area', 2, 60),
  addressLine: text('Address', 5, 160),
  isDefault: z.boolean().optional(),
});

/** Shared by the address APIs and by checkout (new address typed at checkout) */
export const addressInput = addressFields.extend({
  label: addressFields.shape.label.default('Home'),
});

export type AddressInput = z.infer<typeof addressInput>;

const newPassword = z
  .string({ error: 'New password is required' })
  .min(8, 'At least 8 characters')
  .max(72, 'At most 72 characters')
  .regex(/[A-Za-z]/, 'Add at least one letter')
  .regex(/\d/, 'Add at least one number');

const updateProfile = z
  .object({
    name: z.string().trim().max(60, 'Name must be at most 60 characters').optional(),
    email: z.email('Enter a valid email address').trim().toLowerCase().optional(),
    phone: z
      .string()
      .transform((v, ctx) => {
        const phone = normalizeBdPhone(v);
        if (!phone) {
          ctx.addIssue({
            code: 'custom',
            message: 'Enter a Bangladeshi mobile number (01XXXXXXXXX)',
          });
          return z.NEVER;
        }
        return phone;
      })
      .optional(),
    /** Needed when changing email or phone (they are used to sign in) */
    currentPassword: z.string().optional(),
  })
  .refine((b) => b.name !== undefined || b.email !== undefined || b.phone !== undefined, {
    message: 'Nothing to update',
  });

export type UpdateProfileInput = z.infer<typeof updateProfile>;

export const UserValidation = {
  updateProfile: z.object({ body: updateProfile }),
  changePassword: z.object({
    body: z
      .object({
        currentPassword: z
          .string({ error: 'Enter your current password' })
          .min(1, 'Enter your current password'),
        newPassword,
      })
      .refine((b) => b.currentPassword !== b.newPassword, {
        message: 'Choose a password different from the current one',
        path: ['newPassword'],
      }),
  }),
  createAddress: z.object({ body: addressInput }),
  updateAddress: z.object({
    params: z.object({ addressId: objectId('address id') }),
    // No defaults here: a PATCH only changes the fields it sends
    body: addressFields.partial(),
  }),
  addressParam: z.object({ params: z.object({ addressId: objectId('address id') }) }),
};
