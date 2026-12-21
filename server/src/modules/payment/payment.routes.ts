// server/src/modules/payment/payment.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { PaymentController } from './payment.controller';
import { PaymentValidation } from './payment.validation';

const router = Router();

// Customer starts (or retries) paying an order → { gatewayUrl }
router.post(
  '/sslcommerz/init',
  auth(),
  validateRequest(PaymentValidation.init),
  PaymentController.init,
);

// Called by SSLCommerz — public on purpose. Nothing here is trusted until it is validated
// with SSLCommerz's validation service (see payment.service.ts).
router.post('/sslcommerz/success', PaymentController.success);
router.post('/sslcommerz/fail', PaymentController.fail);
router.post('/sslcommerz/cancel', PaymentController.cancel);
router.post('/sslcommerz/ipn', PaymentController.ipn);

export const PaymentRoutes = router;
