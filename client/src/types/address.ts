// client/src/types/address.ts
// Mirrors docs/api-contract.md → Addresses (WEB-7)
export type AddressLabel = 'Home' | 'Office' | 'Other';

export interface Address {
  _id: string;
  label: AddressLabel;
  /** Who receives the parcel */
  fullName: string;
  /** 01XXXXXXXXX */
  phone: string;
  district: string;
  area: string;
  addressLine: string;
  isDefault: boolean;
}

/** What you send to create/edit an address */
export type AddressInput = Omit<Address, '_id' | 'isDefault'> & { isDefault?: boolean };
