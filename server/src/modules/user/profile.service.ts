// server/src/modules/user/profile.service.ts
// The signed-in customer's own profile and password (WEB-9).
import { AppError } from '../../utils/AppError';
import { issueTokens, toPublicUser } from '../auth/auth.service';
import { User } from './user.model';
import type { UpdateProfileInput } from './user.validation';

const LABEL = { email: 'email', phone: 'phone number' } as const;

const getProfile = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, 'User not found');
  return toPublicUser(user);
};

const updateProfile = async (userId: string, input: UpdateProfileInput) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new AppError(404, 'User not found');

  const changing = (['email', 'phone'] as const).filter(
    (field) => input[field] !== undefined && input[field] !== user[field],
  );

  // Email and phone are sign-in details → confirm it's really them
  if (changing.length > 0) {
    if (!input.currentPassword) {
      throw new AppError(
        400,
        'Enter your current password to change your sign-in details',
        'PASSWORD_REQUIRED',
      );
    }
    if (!(await user.isPasswordMatched(input.currentPassword))) {
      throw new AppError(400, 'Your current password is incorrect', 'WRONG_PASSWORD');
    }
    for (const field of changing) {
      if (await User.exists({ [field]: input[field], _id: { $ne: user._id } })) {
        throw new AppError(
          409,
          `Another account already uses this ${LABEL[field]}`,
          `${field.toUpperCase()}_TAKEN`,
        );
      }
      user[field] = input[field];
    }
  }

  if (input.name !== undefined) user.name = input.name || undefined;
  await user.save();
  return toPublicUser(user);
};

/** Returns fresh tokens: this device stays signed in, every other session is signed out */
const changePassword = async (userId: string, currentPassword: string, newPassword: string) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new AppError(404, 'User not found');
  if (!(await user.isPasswordMatched(currentPassword))) {
    throw new AppError(400, 'Your current password is incorrect', 'WRONG_PASSWORD');
  }
  user.password = newPassword; // hashed and passwordChangedAt set by the model
  await user.save();
  return { user: toPublicUser(user), ...issueTokens(user) };
};

export const ProfileService = { getProfile, updateProfile, changePassword };
