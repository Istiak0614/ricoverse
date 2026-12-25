// server/src/modules/admin/admin.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { AdminService } from './admin.service';
import { AdminValidation, parseQuery } from './admin.validation';

const ok = <T>(
  message: string,
  data: T,
  meta?: { page: number; limit: number; total: number; totalPage: number },
) => ({
  statusCode: 200,
  message,
  data,
  ...(meta && { meta }),
});
const orderNumber = (p: Record<string, unknown>) => String(p.orderNumber).toUpperCase();

export const AdminController = {
  stats: catchAsync(async (req, res) => {
    const { days } = parseQuery(AdminValidation.stats, req.query);
    sendResponse(res, ok('Stats fetched', await AdminService.getStats(days)));
  }),

  orders: catchAsync(async (req, res) => {
    const { data, meta } = await AdminService.listOrders(
      parseQuery(AdminValidation.orders, req.query),
    );
    sendResponse(res, ok('Orders fetched', data, meta));
  }),
  order: catchAsync(async (req, res) => {
    sendResponse(res, ok('Order fetched', await AdminService.getOrder(orderNumber(req.params))));
  }),
  orderStatus: catchAsync(async (req, res) => {
    const data = await AdminService.updateOrderStatus(
      orderNumber(req.params),
      req.body.status,
      req.user!.userId,
      req.body.note,
    );
    sendResponse(res, ok('Order updated', data));
  }),
  orderPayment: catchAsync(async (req, res) => {
    const data = await AdminService.updateOrderPayment(
      orderNumber(req.params),
      req.body.paymentStatus,
      req.user!.userId,
      req.body.note,
    );
    sendResponse(res, ok('Payment updated', data));
  }),
  refunds: catchAsync(async (_req, res) => {
    sendResponse(res, ok('Refunds fetched', await AdminService.listRefundsNeeded()));
  }),

  products: catchAsync(async (req, res) => {
    const { data, meta } = await AdminService.listProducts(
      parseQuery(AdminValidation.products, req.query),
    );
    sendResponse(res, ok('Products fetched', data, meta));
  }),
  product: catchAsync(async (req, res) => {
    sendResponse(res, ok('Product fetched', await AdminService.getProduct(String(req.params.id))));
  }),
  productBulk: catchAsync(async (req, res) => {
    const { ids, action } = req.body as {
      ids: string[];
      action: 'show' | 'hide' | 'archive' | 'restore';
    };
    const data = await AdminService.bulkProducts(ids, action);
    sendResponse(res, ok(`${data.changed} product(s) updated`, data));
  }),
  categories: catchAsync(async (_req, res) => {
    sendResponse(res, ok('Categories fetched', await AdminService.listCategories()));
  }),

  users: catchAsync(async (req, res) => {
    const { data, meta } = await AdminService.listUsers(
      parseQuery(AdminValidation.users, req.query),
    );
    sendResponse(res, ok('Users fetched', data, meta));
  }),

  reviews: catchAsync(async (req, res) => {
    const { data, meta } = await AdminService.listReviews(
      parseQuery(AdminValidation.reviews, req.query),
    );
    sendResponse(res, ok('Reviews fetched', data, meta));
  }),
  reviewVisibility: catchAsync(async (req, res) => {
    const data = await AdminService.setReviewHidden(String(req.params.reviewId), req.body.isHidden);
    sendResponse(res, ok(req.body.isHidden ? 'Review hidden' : 'Review shown', data));
  }),
};
