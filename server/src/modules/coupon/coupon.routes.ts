// server/src/modules/coupon/coupon.routes.ts
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { CouponController } from './coupon.controller';
import { CouponValidation } from './coupon.validation';

const router = Router();

// Stop people guessing codes: 20 tries per 15 minutes
const applyLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many codes tried. Please wait a few minutes.',
    errorSources: [],
  },
});

router.post(
  '/apply',
  auth(),
  applyLimiter,
  validateRequest(CouponValidation.apply),
  CouponController.apply,
);

// Admin (screens in WEB-12)
router.get('/', auth(USER_ROLE.admin), CouponController.list);
router.post(
  '/',
  auth(USER_ROLE.admin),
  validateRequest(CouponValidation.create),
  CouponController.create,
);
router.patch(
  '/:couponId',
  auth(USER_ROLE.admin),
  validateRequest(CouponValidation.update),
  CouponController.update,
);
router.delete(
  '/:couponId',
  auth(USER_ROLE.admin),
  validateRequest(CouponValidation.couponParam),
  CouponController.remove,
);

export const CouponRoutes = router;
