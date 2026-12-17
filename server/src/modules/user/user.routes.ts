// server/src/modules/user/user.routes.ts
// /users/me/... — the signed-in customer's own data. (Profile & password come in WEB-9.)
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { UserController } from './user.controller';
import { UserValidation } from './user.validation';

const router = Router();

router.use(auth());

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
