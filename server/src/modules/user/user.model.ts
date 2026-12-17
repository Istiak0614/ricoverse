// server/src/modules/user/user.model.ts
import bcrypt from 'bcryptjs';
import { Schema, model } from 'mongoose';
import { config } from '../../config';
import { ADDRESS_LABELS, USER_ROLE, USER_ROLES } from './user.constant';
import type { IAddress, IUser, IUserMethods, UserModel } from './user.interface';

const addressSchema = new Schema<IAddress>(
  {
    label: { type: String, enum: ADDRESS_LABELS, default: 'Home' },
    fullName: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, required: true, match: /^01[3-9]\d{8}$/ },
    district: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true, maxlength: 60 },
    addressLine: { type: String, required: true, trim: true, maxlength: 160 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    // Optional: sign-up only asks for email OR phone + password. Users can add a name later.
    name: { type: String, trim: true, maxlength: 60 },
    // Email and phone are each optional, but every account must have at least one (see below).
    // sparse: the unique rule only applies to accounts that HAVE the field.
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    // Always stored as 01XXXXXXXXX (see utils/phone.ts)
    phone: { type: String, unique: true, sparse: true, trim: true, match: /^01[3-9]\d{8}$/ },
    // select: false → the hash is never returned unless a query asks for '+password'
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: USER_ROLES, default: USER_ROLE.customer },
    avatar: { type: String },
    isBlocked: { type: Boolean, default: false },
    passwordChangedAt: { type: Date, select: false },
    // Saved delivery addresses — only loaded by the address and order services
    addresses: { type: [addressSchema], default: [], select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.password;
        delete ret.passwordChangedAt;
        delete ret.addresses;
        return ret;
      },
    },
  },
);

userSchema.pre('validate', function () {
  if (!this.email && !this.phone) {
    this.invalidate('email', 'An email address or phone number is required');
  }
});

// Hash the password whenever it is created or changed.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, config.bcryptSaltRounds);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.isPasswordMatched = function (plainPassword: string) {
  return bcrypt.compare(plainPassword, this.password);
};

userSchema.methods.changedPasswordAfter = function (jwtIssuedAt: number) {
  if (!this.passwordChangedAt) return false;
  return Math.floor(this.passwordChangedAt.getTime() / 1000) > jwtIssuedAt;
};

export const User = model<IUser, UserModel>('User', userSchema);
