// server/src/modules/category/category.service.ts
import { Types } from 'mongoose';
import { AppError } from '../../utils/AppError';
import { uniqueSlug } from '../../utils/slugify';
import { Product } from '../product/product.model';
import { Category } from './category.model';
import type { CreateCategoryInput, UpdateCategoryInput } from './category.validation';

const assertParentIsValid = async (parentId: string | null | undefined, selfId?: string) => {
  if (!parentId) return;
  if (parentId === selfId) throw new AppError(400, 'A category cannot be its own parent');
  const parent = await Category.findById(parentId);
  if (!parent) throw new AppError(404, 'Parent category not found');
  if (parent.parent) throw new AppError(400, 'Categories can only be nested one level deep');
};

const getAll = async ({ includeInactive = false } = {}) => {
  return Category.find(includeInactive ? {} : { isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .populate('parent', 'name slug');
};

const getBySlug = async (slug: string) => {
  const category = await Category.findOne({ slug, isActive: true }).populate('parent', 'name slug');
  if (!category) throw new AppError(404, 'Category not found');
  const children = await Category.find({ parent: category._id, isActive: true }).sort({
    sortOrder: 1,
  });
  return { ...category.toObject(), children };
};

/** The category and its sub-categories — used to filter products by "Women" etc. */
const getIdsWithChildren = async (slug: string): Promise<Types.ObjectId[] | null> => {
  const category = await Category.findOne({ slug, isActive: true }).select('_id');
  if (!category) return null;
  const children = await Category.find({ parent: category._id, isActive: true }).select('_id');
  return [category._id, ...children.map((c) => c._id)];
};

const create = async (payload: CreateCategoryInput) => {
  await assertParentIsValid(payload.parent);
  const slug = await uniqueSlug(payload.name, (s) => Category.exists({ slug: s }));
  return Category.create({ ...payload, slug });
};

const update = async (id: string, payload: UpdateCategoryInput) => {
  const category = await Category.findById(id);
  if (!category) throw new AppError(404, 'Category not found');
  await assertParentIsValid(payload.parent, id);
  // The slug stays the same when renaming, so existing links keep working
  Object.assign(category, payload);
  await category.save();
  return category;
};

const remove = async (id: string) => {
  const category = await Category.findById(id);
  if (!category) throw new AppError(404, 'Category not found');

  const [productCount, childCount] = await Promise.all([
    Product.countDocuments({ category: category._id }),
    Category.countDocuments({ parent: category._id }),
  ]);
  if (productCount > 0) {
    // Archived products (CR-3) still belong to it, so old orders and reports keep their category
    const archived = await Product.countDocuments({ category: category._id, isArchived: true });
    throw new AppError(
      409,
      `Move or delete its ${productCount} product(s) first` +
        (archived
          ? ` — ${archived} of them archived (Products → Archived → Edit to move them)`
          : ''),
    );
  }
  if (childCount > 0) throw new AppError(409, 'Delete or move its sub-categories first');

  await category.deleteOne();
};

export const CategoryService = { getAll, getBySlug, getIdsWithChildren, create, update, remove };
