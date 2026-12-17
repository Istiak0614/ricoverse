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

export const UserValidation = {
  createAddress: z.object({ body: addressInput }),
  updateAddress: z.object({
    params: z.object({ addressId: objectId('address id') }),
    // No defaults here: a PATCH only changes the fields it sends
    body: addressFields.partial(),
  }),
  addressParam: z.object({ params: z.object({ addressId: objectId('address id') }) }),
};
