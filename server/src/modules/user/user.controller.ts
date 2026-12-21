// server/src/modules/user/user.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { setRefreshCookie } from '../auth/auth.controller';
import { ProfileService } from './profile.service';
import { UserService } from './user.service';

const getAddresses = catchAsync(async (req, res) => {
  const data = await UserService.getAddresses(req.user!.userId);
  sendResponse(res, { statusCode: 200, message: 'Addresses fetched', data });
});

const addAddress = catchAsync(async (req, res) => {
  const data = await UserService.addAddress(req.user!.userId, req.body);
  sendResponse(res, { statusCode: 201, message: 'Address saved', data });
});

const updateAddress = catchAsync(async (req, res) => {
  const data = await UserService.updateAddress(
    req.user!.userId,
    String(req.params.addressId),
    req.body,
  );
  sendResponse(res, { statusCode: 200, message: 'Address updated', data });
});

const setDefault = catchAsync(async (req, res) => {
  const data = await UserService.setDefault(req.user!.userId, String(req.params.addressId));
  sendResponse(res, { statusCode: 200, message: 'Default address changed', data });
});

const deleteAddress = catchAsync(async (req, res) => {
  const data = await UserService.deleteAddress(req.user!.userId, String(req.params.addressId));
  sendResponse(res, { statusCode: 200, message: 'Address removed', data });
});

const getProfile = catchAsync(async (req, res) => {
  const data = await ProfileService.getProfile(req.user!.userId);
  sendResponse(res, { statusCode: 200, message: 'Profile fetched', data });
});

const updateProfile = catchAsync(async (req, res) => {
  const data = await ProfileService.updateProfile(req.user!.userId, req.body);
  sendResponse(res, { statusCode: 200, message: 'Profile updated', data });
});

const changePassword = catchAsync(async (req, res) => {
  const { refreshToken, ...data } = await ProfileService.changePassword(
    req.user!.userId,
    req.body.currentPassword,
    req.body.newPassword,
  );
  setRefreshCookie(res, refreshToken);
  sendResponse(res, { statusCode: 200, message: 'Password changed', data });
});

export const UserController = {
  getProfile,
  updateProfile,
  changePassword,
  getAddresses,
  addAddress,
  updateAddress,
  setDefault,
  deleteAddress,
};
