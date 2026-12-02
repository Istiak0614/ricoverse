// server/src/modules/category/category.routes.ts
import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { CategoryController } from './category.controller';
import { CategoryValidation } from './category.validation';

const router = Router();

// Public
router.get('/', CategoryController.getAll);
router.get('/:slug', CategoryController.getBySlug);

// Admin
router.post(
  '/',
  auth(USER_ROLE.admin),
  validateRequest(CategoryValidation.create),
  CategoryController.create,
);
router.patch(
  '/:id',
  auth(USER_ROLE.admin),
  validateRequest(CategoryValidation.update),
  CategoryController.update,
);
router.delete('/:id', auth(USER_ROLE.admin), CategoryController.remove);

export const CategoryRoutes = router;
