// server/src/modules/category/category.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { CategoryService } from './category.service';

const getAll = catchAsync(async (_req, res) => {
  const data = await CategoryService.getAll();
  sendResponse(res, { statusCode: 200, message: 'Categories fetched', data });
});

const getBySlug = catchAsync(async (req, res) => {
  const data = await CategoryService.getBySlug(String(req.params.slug));
  sendResponse(res, { statusCode: 200, message: 'Category fetched', data });
});

const create = catchAsync(async (req, res) => {
  const data = await CategoryService.create(req.body);
  sendResponse(res, { statusCode: 201, message: 'Category created', data });
});

const update = catchAsync(async (req, res) => {
  const data = await CategoryService.update(String(req.params.id), req.body);
  sendResponse(res, { statusCode: 200, message: 'Category updated', data });
});

const remove = catchAsync(async (req, res) => {
  await CategoryService.remove(String(req.params.id));
  sendResponse(res, { statusCode: 200, message: 'Category deleted', data: null });
});

export const CategoryController = { getAll, getBySlug, create, update, remove };
