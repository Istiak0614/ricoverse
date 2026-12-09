// server/src/modules/auth/auth.validation.ts
// Sign up and sign in take ONE "identifier" field: an email address OR a Bangladeshi mobile number.
import { z } from 'zod';
import { normalizeBdPhone } from '../../utils/phone';

const password = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters') // bcrypt only uses the first 72 bytes
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const emailFormat = z.email();

export type Identifier = { field: 'email' | 'phone'; value: string };

/**
 * "Jawad@Example.com"   → { field: 'email', value: 'jawad@example.com' }
 * "+880 1712-345678"    → { field: 'phone', value: '01712345678' }
 * anything else         → validation error on "identifier"
 */
const identifier = z
  .string({ error: 'Enter your email or phone number' })
  .trim()
  .min(1, 'Enter your email or phone number')
  .max(254)
  .transform((value, ctx): Identifier => {
    if (value.includes('@')) {
      const email = value.toLowerCase();
      if (emailFormat.safeParse(email).success) return { field: 'email', value: email };
      ctx.addIssue({ code: 'custom', message: 'Enter a valid email address' });
      return z.NEVER;
    }
    const phone = normalizeBdPhone(value);
    if (phone) return { field: 'phone', value: phone };
    ctx.addIssue({
      code: 'custom',
      message: 'Enter a valid email or Bangladeshi mobile number (01XXXXXXXXX)',
    });
    return z.NEVER;
  });

const register = z.object({
  body: z.object({ identifier, password }),
});

const login = z.object({
  body: z.object({
    identifier,
    password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
  }),
});

export const AuthValidation = { register, login };

export type RegisterInput = z.infer<typeof register>['body'];
export type LoginInput = z.infer<typeof login>['body'];
