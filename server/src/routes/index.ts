// server/src/routes/index.ts
// Every module router is mounted here. To add a module, add one line to `moduleRoutes`.
import { Router } from 'express';
import { AdminRoutes } from '../modules/admin/admin.routes';
import { AuthRoutes } from '../modules/auth/auth.routes';
import { CartRoutes } from '../modules/cart/cart.routes';
import { CategoryRoutes } from '../modules/category/category.routes';
import { HealthRoutes } from '../modules/health/health.routes';
import { CouponRoutes } from '../modules/coupon/coupon.routes';
import { OrderRoutes } from '../modules/order/order.routes';
import { ReviewRoutes } from '../modules/review/review.routes';
import { SeoRoutes } from '../modules/seo/seo.routes';
import { PaymentRoutes } from '../modules/payment/payment.routes';
import { ProductRoutes } from '../modules/product/product.routes';
import { UploadRoutes } from '../modules/upload/upload.routes';
import { UserRoutes } from '../modules/user/user.routes';
import { WishlistRoutes } from '../modules/wishlist/wishlist.routes';

const router = Router();

const moduleRoutes: { path: string; route: Router }[] = [
  { path: '/health', route: HealthRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/categories', route: CategoryRoutes },
  { path: '/products', route: ProductRoutes },
  { path: '/uploads', route: UploadRoutes },
  { path: '/cart', route: CartRoutes },
  { path: '/wishlist', route: WishlistRoutes },
  { path: '/users', route: UserRoutes },
  { path: '/orders', route: OrderRoutes },
  { path: '/payments', route: PaymentRoutes },
  { path: '/reviews', route: ReviewRoutes },
  { path: '/coupons', route: CouponRoutes },
  { path: '/admin', route: AdminRoutes },
  { path: '/seo', route: SeoRoutes },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
