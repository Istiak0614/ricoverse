// server/src/modules/order/order.controller.ts
import type { Request } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { OrderService } from './order.service';
import { OrderValidation } from './order.validation';

const orderNumber = (req: Request) => String(req.params.orderNumber).toUpperCase();

const getCheckoutOptions = catchAsync(async (_req, res) => {
  sendResponse(res, {
    statusCode: 200,
    message: 'Checkout options fetched',
    data: OrderService.getCheckoutOptions(),
  });
});

const createOrder = catchAsync(async (req, res) => {
  const { order, created } = await OrderService.createOrder(req.user!.userId, req.body);
  sendResponse(res, {
    statusCode: created ? 201 : 200,
    message: created ? 'Order placed' : 'Order already placed',
    data: order,
  });
});

const getMyOrders = catchAsync(async (req, res) => {
  const { page, limit } = OrderValidation.myOrders.shape.query.parse(req.query);
  const { data, meta } = await OrderService.getMyOrders(req.user!.userId, page, limit);
  sendResponse(res, { statusCode: 200, message: 'Orders fetched', data, meta });
});

const getMyOrder = catchAsync(async (req, res) => {
  const data = await OrderService.getMyOrder(req.user!.userId, orderNumber(req));
  sendResponse(res, { statusCode: 200, message: 'Order fetched', data });
});

const cancelMyOrder = catchAsync(async (req, res) => {
  const data = await OrderService.cancelMyOrder(
    req.user!.userId,
    orderNumber(req),
    req.body?.reason,
  );
  sendResponse(res, { statusCode: 200, message: 'Order cancelled', data });
});

export const OrderController = {
  getCheckoutOptions,
  createOrder,
  getMyOrders,
  getMyOrder,
  cancelMyOrder,
};
