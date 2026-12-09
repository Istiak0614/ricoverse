// client/src/lib/user.ts
// Accounts may have only an email or only a phone (no name yet), so never assume a name.
import type { User } from '@/types/user';

/** "01712345678" → "01712-345678" */
export const formatPhone = (phone: string) => `${phone.slice(0, 5)}-${phone.slice(5)}`;

/** First name if we have one, otherwise null */
export const getFirstName = (user: Pick<User, 'name'>) =>
  user.name?.trim() ? user.name.trim().split(/\s+/)[0] : null;

/** Short label for the header: first name, else email, else phone */
export const getAccountLabel = (user: Pick<User, 'name' | 'email' | 'phone'>) =>
  getFirstName(user) ?? user.email ?? (user.phone ? formatPhone(user.phone) : 'Account');
