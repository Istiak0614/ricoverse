// server/src/modules/wishlist/wishlist.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { WishlistController } from './wishlist.controller';
import { WishlistValidation } from './wishlist.validation';

const router = Router();

router.use(auth());
router.get('/', WishlistController.getWishlist);
router.get('/ids', WishlistController.getIds);
router.put('/:productId', validateRequest(WishlistValidation.product), WishlistController.add);
router.delete(
  '/:productId',
  validateRequest(WishlistValidation.product),
  WishlistController.remove,
);

export const WishlistRoutes = router;
