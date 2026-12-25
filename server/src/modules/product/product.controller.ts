// server/src/modules/product/product.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { ProductService } from './product.service';
import { ProductValidation } from './product.validation';

const getProducts = catchAsync(async (req, res) => {
  // req.query is read-only in Express 5, so we parse it here instead of in validateRequest
  const query = ProductValidation.listQuery.parse(req.query);
  const { data, meta } = await ProductService.getProducts(query);
  sendResponse(res, { statusCode: 200, message: 'Products fetched', data, meta });
});

const getFilterOptions = catchAsync(async (req, res) => {
  const query = ProductValidation.listQuery.parse(req.query);
  const data = await ProductService.getFilterOptions(query);
  sendResponse(res, { statusCode: 200, message: 'Filter options fetched', data });
});

const getSuggestions = catchAsync(async (req, res) => {
  const { q } = ProductValidation.suggestionsQuery.parse(req.query);
  const data = await ProductService.getSuggestions(q);
  sendResponse(res, { statusCode: 200, message: 'Suggestions fetched', data });
});

const getBySlug = catchAsync(async (req, res) => {
  const data = await ProductService.getBySlug(String(req.params.slug));
  sendResponse(res, { statusCode: 200, message: 'Product fetched', data });
});

const getRelated = catchAsync(async (req, res) => {
  const data = await ProductService.getRelated(String(req.params.slug));
  sendResponse(res, { statusCode: 200, message: 'Related products fetched', data });
});

const create = catchAsync(async (req, res) => {
  const data = await ProductService.create(req.body);
  sendResponse(res, { statusCode: 201, message: 'Product created', data });
});

const update = catchAsync(async (req, res) => {
  const data = await ProductService.update(String(req.params.id), req.body);
  sendResponse(res, { statusCode: 200, message: 'Product updated', data });
});

const deleteCheck = catchAsync(async (req, res) => {
  const data = await ProductService.deleteCheck(String(req.params.id));
  sendResponse(res, { statusCode: 200, message: 'Delete check', data });
});

const remove = catchAsync(async (req, res) => {
  const data = await ProductService.remove(String(req.params.id));
  sendResponse(res, {
    statusCode: 200,
    message:
      data.result === 'deleted'
        ? `${data.title} was deleted`
        : `${data.title} has orders, so it was archived instead`,
    data,
  });
});

const restore = catchAsync(async (req, res) => {
  const data = await ProductService.restore(String(req.params.id));
  sendResponse(res, { statusCode: 200, message: `${data.title} is back (hidden)`, data });
});

export const ProductController = {
  deleteCheck,
  restore,
  getProducts,
  getFilterOptions,
  getSuggestions,
  getBySlug,
  getRelated,
  create,
  update,
  remove,
};
