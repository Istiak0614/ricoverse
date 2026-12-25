// server/src/modules/admin/admin.routes.ts
// Back office (WEB-12). Everything here is admins only.
// Creating/editing products, categories and coupons uses their own admin-only routes
// (POST/PATCH/DELETE /products, /categories, /coupons) — these add lists and order handling.
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { AdminController as C } from './admin.controller';
import { AdminValidation as V } from './admin.validation';

const router = Router();
router.use(auth(USER_ROLE.admin));

router.get('/stats', validateRequest(V.stats), C.stats);

router.get('/orders', validateRequest(V.orders), C.orders);
router.get('/orders/:orderNumber', validateRequest(V.orderNumber), C.order);
router.patch('/orders/:orderNumber/status', validateRequest(V.orderStatus), C.orderStatus);
router.patch('/orders/:orderNumber/payment', validateRequest(V.orderPayment), C.orderPayment);
router.get('/refunds', C.refunds);

router.get('/products', validateRequest(V.products), C.products);
router.patch('/products/bulk', validateRequest(V.productBulk), C.productBulk);
router.get('/products/:id', validateRequest(V.productId), C.product);
router.get('/categories', C.categories);

router.get('/users', validateRequest(V.users), C.users);

router.get('/reviews', validateRequest(V.reviews), C.reviews);
router.patch('/reviews/:reviewId', validateRequest(V.reviewVisibility), C.reviewVisibility);

export const AdminRoutes = router;
