// server/src/modules/order/order.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { OrderController } from './order.controller';
import { OrderValidation } from './order.validation';

const router = Router();

// Public: delivery methods, fees and payment methods for the checkout page
router.get('/checkout-options', OrderController.getCheckoutOptions);

router.use(auth());
router.post('/', validateRequest(OrderValidation.createOrder), OrderController.createOrder);
router.get('/my', validateRequest(OrderValidation.myOrders), OrderController.getMyOrders);
router.get(
  '/my/:orderNumber',
  validateRequest(OrderValidation.orderNumber),
  OrderController.getMyOrder,
);
router.patch(
  '/my/:orderNumber/payment-method',
  validateRequest(OrderValidation.paymentMethod),
  OrderController.switchToCod,
);
router.patch(
  '/my/:orderNumber/cancel',
  validateRequest(OrderValidation.cancel),
  OrderController.cancelMyOrder,
);

export const OrderRoutes = router;
