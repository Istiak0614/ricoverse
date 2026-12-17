// server/src/modules/user/user.service.ts
// Saved delivery addresses. Rules:
//   • up to 5 per customer
//   • exactly one default whenever there is at least one address
//   • the first address added becomes the default
import { AppError } from '../../utils/AppError';
import { MAX_ADDRESSES } from './user.constant';
import { User } from './user.model';
import type { AddressInput } from './user.validation';

const loadUser = async (userId: string) => {
  const user = await User.findById(userId).select('+addresses');
  if (!user) throw new AppError(404, 'User not found');
  return user;
};

type UserWithAddresses = Awaited<ReturnType<typeof loadUser>>;

/** Default first, then in the order they were added */
const list = (user: UserWithAddresses) =>
  [...user.addresses]
    .map((a) => a.toObject())
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

const makeDefault = (user: UserWithAddresses, addressId: string) => {
  user.addresses.forEach((a) => {
    a.isDefault = String(a._id) === addressId;
  });
};

const getAddresses = async (userId: string) => list(await loadUser(userId));

const getAddress = async (userId: string, addressId: string) => {
  const user = await loadUser(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new AppError(404, 'Address not found');
  return address.toObject();
};

const addAddress = async (userId: string, input: AddressInput) => {
  const user = await loadUser(userId);
  if (user.addresses.length >= MAX_ADDRESSES) {
    throw new AppError(400, `You can save up to ${MAX_ADDRESSES} addresses. Remove one first.`);
  }
  const shouldBeDefault = input.isDefault || user.addresses.length === 0;
  user.addresses.push({ ...input, isDefault: false });
  const added = user.addresses[user.addresses.length - 1];
  if (shouldBeDefault) makeDefault(user, String(added._id));
  await user.save();
  return { address: added.toObject(), addresses: list(user) };
};

const updateAddress = async (userId: string, addressId: string, input: Partial<AddressInput>) => {
  const user = await loadUser(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new AppError(404, 'Address not found');
  const { isDefault, ...fields } = input;
  address.set(fields);
  if (isDefault) makeDefault(user, addressId);
  await user.save();
  return list(user);
};

const setDefault = async (userId: string, addressId: string) => {
  const user = await loadUser(userId);
  if (!user.addresses.id(addressId)) throw new AppError(404, 'Address not found');
  makeDefault(user, addressId);
  await user.save();
  return list(user);
};

const deleteAddress = async (userId: string, addressId: string) => {
  const user = await loadUser(userId);
  const address = user.addresses.id(addressId);
  if (!address) return list(user); // already gone
  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length > 0) user.addresses[0].isDefault = true;
  await user.save();
  return list(user);
};

export const UserService = {
  getAddresses,
  getAddress,
  addAddress,
  updateAddress,
  setDefault,
  deleteAddress,
};
