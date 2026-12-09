// client/src/types/user.ts
// Mirrors PublicUser in docs/api-contract.md
export type UserRole = 'customer' | 'admin';

export interface User {
  _id: string;
  /** Optional: sign-up only asks for email or phone + password */
  name?: string | null;
  /** Every account has an email or a phone (or both) */
  email?: string | null;
  role: UserRole;
  /** Always 01XXXXXXXXX */
  phone?: string | null;
  avatar?: string;
  createdAt: string;
}

export interface AuthPayload {
  user: User;
  accessToken: string;
}
