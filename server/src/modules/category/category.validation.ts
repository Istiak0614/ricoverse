// server/src/modules/category/category.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';

const fields = {
  name: z.string({ error: 'Name is required' }).trim().min(2).max(60),
  description: z.string().trim().max(500).optional(),
  image: z.url('Image must be a URL').optional(),
  parent: objectId('parent category').nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
};

const create = z.object({ body: z.object(fields) });

const update = z.object({
  params: z.object({ id: objectId('category id') }),
  body: z.object(fields).partial(),
});

export const CategoryValidation = { create, update };
export type CreateCategoryInput = z.infer<typeof create>['body'];
export type UpdateCategoryInput = z.infer<typeof update>['body'];
