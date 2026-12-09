// client/src/lib/validations/auth.ts
// Same rules as server/src/modules/auth/auth.validation.ts, so users see errors before submitting.
// Sign up and sign in both use ONE field for "email or phone".
import { z } from 'zod';

/** "+880 1712-345678" → "01712345678"; null if it isn't a Bangladeshi mobile number */
export const normalizeBdPhone = (input: string): string | null => {
  const digits = input.replace(/[\s\-().]/g, '').replace(/^\+/, '');
  const local = digits.startsWith('880') ? `0${digits.slice(3)}` : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
};

const emailFormat = z.email();

const identifier = z
  .string()
  .trim()
  .min(1, 'Enter your email or phone number')
  .superRefine((value, ctx) => {
    if (!value) return;
    if (value.includes('@')) {
      if (!emailFormat.safeParse(value).success) {
        ctx.addIssue({ code: 'custom', message: 'Enter a valid email address' });
      }
    } else if (!normalizeBdPhone(value)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid email or Bangladeshi mobile number (01XXXXXXXXX)',
      });
    }
  });

export const loginSchema = z.object({
  identifier,
  password: z.string().min(1, 'Enter your password'),
});

export const registerSchema = z.object({
  identifier,
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .max(72, 'At most 72 characters')
    .regex(/[A-Za-z]/, 'Add at least one letter')
    .regex(/\d/, 'Add at least one number'),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
