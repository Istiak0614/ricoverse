// server/src/modules/user/user.constant.ts
export const USER_ROLE = {
  customer: 'customer',
  admin: 'admin',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_ROLES = Object.values(USER_ROLE);

export const ADDRESS_LABELS = ['Home', 'Office', 'Other'] as const;
export type AddressLabel = (typeof ADDRESS_LABELS)[number];
/** Most saved addresses per customer */
export const MAX_ADDRESSES = 5;
