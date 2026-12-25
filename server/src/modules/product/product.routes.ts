// server/src/modules/product/product.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { ProductController } from './product.controller';
import { ProductValidation } from './product.validation';

const router = Router();

// Public
router.get('/', ProductController.getProducts);
// These two must come before '/:slug', or "filters" would be read as a product slug
router.get('/filters', ProductController.getFilterOptions);
router.get('/suggestions', ProductController.getSuggestions);
router.get('/:slug', ProductController.getBySlug);
router.get('/:slug/related', ProductController.getRelated);

// Admin
router.post(
  '/',
  auth(USER_ROLE.admin),
  validateRequest(ProductValidation.create),
  ProductController.create,
);
router.patch(
  '/:id',
  auth(USER_ROLE.admin),
  validateRequest(ProductValidation.update),
  ProductController.update,
);
router.get('/:id/delete-check', auth(USER_ROLE.admin), ProductController.deleteCheck);
router.delete('/:id', auth(USER_ROLE.admin), ProductController.remove);
router.post('/:id/restore', auth(USER_ROLE.admin), ProductController.restore);

export const ProductRoutes = router;
