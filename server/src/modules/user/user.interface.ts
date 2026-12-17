// server/src/modules/user/user.interface.ts
import type { HydratedDocument, Model, Types } from 'mongoose';
import type { AddressLabel, UserRole } from './user.constant';

/** A saved delivery address (sub-document of User) */
export interface IAddress {
  _id: Types.ObjectId;
  label: AddressLabel;
  /** Who receives the parcel */
  fullName: string;
  /** 01XXXXXXXXX — the courier calls this number */
  phone: string;
  /** One of the 64 districts (constants/bdDistricts.ts) */
  district: string;
  /** Thana / area, e.g. "Dhanmondi" */
  area: string;
  /** House, road, flat */
  addressLine: string;
  isDefault: boolean;
}

export interface IUser {
  name?: string;
  /** At least one of email / phone is always set */
  email?: string;
  password: string;
  role: UserRole;
  /** 01XXXXXXXXX */
  phone?: string;
  avatar?: string;
  isBlocked: boolean;
  passwordChangedAt?: Date;
  /** Not loaded unless asked for (.select('+addresses')) */
  addresses: Types.DocumentArray<IAddress & Types.Subdocument>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserMethods {
  isPasswordMatched(plainPassword: string): Promise<boolean>;
  /** true if the password changed after the token was issued (iat in seconds) */
  changedPasswordAfter(jwtIssuedAt: number): boolean;
}

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface UserModel extends Model<IUser, {}, IUserMethods> {}

/** What the API sends to the client — never includes the password hash. */
export interface PublicUser {
  _id: string;
  name?: string;
  email?: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt: Date;
}
