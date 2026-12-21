// client/src/lib/validations/account.ts
// Same rules as server/src/modules/user/user.validation.ts (WEB-9)
import { z } from 'zod';
import { normalizeBdPhone } from './auth';

const newPassword = z
  .string()
  .min(8, 'At least 8 characters')
  .max(72, 'At most 72 characters')
  .regex(/[A-Za-z]/, 'Add at least one letter')
  .regex(/\d/, 'Add at least one number');

export const profileSchema = z.object({
  name: z.string().trim().max(60, 'Name must be at most 60 characters'),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || normalizeBdPhone(v) !== null,
      'Enter a Bangladeshi mobile number (01XXXXXXXXX)',
    ),
  /** Only needed when email or phone change */
  currentPassword: z.string(),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword,
    confirmPassword: z.string().min(1, 'Type the new password again'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: 'Choose a password different from the current one',
    path: ['newPassword'],
  });

export type PasswordValues = z.infer<typeof passwordSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Choose a rating').max(5),
  fit: z.enum(['small', 'true', 'large']).optional(),
  title: z.string().trim().max(80, 'Title must be at most 80 characters'),
  body: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters')
    .max(1000, 'At most 1000 characters'),
});

export type ReviewValues = z.infer<typeof reviewSchema>;
