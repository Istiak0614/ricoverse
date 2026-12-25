// server/src/modules/order/order.routes.ts
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { OrderController } from './order.controller';
import { OrderValidation } from './order.validation';

const router = Router();

// Public: delivery methods, fees and payment methods for the checkout page
router.get('/checkout-options', OrderController.getCheckoutOptions);

// Public: track an order with its number + delivery phone (CR-3). 15 tries per 15 minutes,
// so nobody can guess their way through order numbers.
const trackLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many tries. Please wait a few minutes and check the order number.',
    errorSources: [],
  },
});
router.post(
  '/track',
  trackLimiter,
  validateRequest(OrderValidation.track),
  OrderController.trackOrder,
);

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
