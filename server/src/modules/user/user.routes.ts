// server/src/modules/user/user.routes.ts
// /users/me/... — the signed-in customer's own data: profile, password, addresses.
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { authLimiter } from '../auth/auth.routes';
import { validateRequest } from '../../middlewares/validateRequest';
import { UserController } from './user.controller';
import { UserValidation } from './user.validation';

const router = Router();

router.use(auth());

router.get('/me', UserController.getProfile);
router.patch('/me', validateRequest(UserValidation.updateProfile), UserController.updateProfile);
// Same brute-force limit as sign-in: the current password is checked here
router.patch(
  '/me/password',
  authLimiter,
  validateRequest(UserValidation.changePassword),
  UserController.changePassword,
);

router.get('/me/addresses', UserController.getAddresses);
router.post(
  '/me/addresses',
  validateRequest(UserValidation.createAddress),
  UserController.addAddress,
);
router.patch(
  '/me/addresses/:addressId',
  validateRequest(UserValidation.updateAddress),
  UserController.updateAddress,
);
router.patch(
  '/me/addresses/:addressId/default',
  validateRequest(UserValidation.addressParam),
  UserController.setDefault,
);
router.delete(
  '/me/addresses/:addressId',
  validateRequest(UserValidation.addressParam),
  UserController.deleteAddress,
);

export const UserRoutes = router;
