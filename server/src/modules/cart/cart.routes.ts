// server/src/modules/cart/cart.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { CartController } from './cart.controller';
import { CartValidation } from './cart.validation';

const router = Router();

// Public: price a guest bag that lives in the browser (nothing is saved)
router.post('/quote', validateRequest(CartValidation.guestItems), CartController.quote);

// Signed-in customers (admins can shop too)
router.use(auth());
router.get('/', CartController.getCart);
router.delete('/', CartController.clearCart);
router.post('/items', validateRequest(CartValidation.addItem), CartController.addItem);
router.patch(
  '/items/:productId/:sku',
  validateRequest(CartValidation.updateItem),
  CartController.updateItem,
);
router.delete(
  '/items/:productId/:sku',
  validateRequest(CartValidation.removeItem),
  CartController.removeItem,
);
router.post('/merge', validateRequest(CartValidation.guestItems), CartController.merge);

export const CartRoutes = router;
