// server/src/modules/review/review.routes.ts
import { Router } from 'express';
import { auth, optionalAuth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { ReviewController } from './review.controller';
import { ReviewValidation } from './review.validation';

const router = Router();

// Public
router.get(
  '/product/:productId',
  optionalAuth,
  validateRequest(ReviewValidation.list),
  ReviewController.list,
);

// Signed in
router.get(
  '/product/:productId/mine',
  auth(),
  validateRequest(ReviewValidation.productParam),
  ReviewController.mine,
);
router.post('/', auth(), validateRequest(ReviewValidation.create), ReviewController.create);
router.patch(
  '/:reviewId',
  auth(),
  validateRequest(ReviewValidation.update),
  ReviewController.update,
);
router.delete(
  '/:reviewId',
  auth(),
  validateRequest(ReviewValidation.reviewParam),
  ReviewController.remove,
);

export const ReviewRoutes = router;
