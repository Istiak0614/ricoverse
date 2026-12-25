// server/src/modules/order/order.controller.ts
import type { Request } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { PaymentService } from '../payment/payment.service';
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
  const userId = req.user!.userId;
  const { order, created } = await OrderService.createOrder(userId, req.body);

  // Online payment: start the SSLCommerz session straight away. If the gateway is down the
  // order still stands — the client shows "Payment didn't go through" with a retry button.
  let payment: { gatewayUrl?: string; paymentError?: string } = {};
  if (order.paymentMethod === 'sslcommerz' && order.paymentStatus !== 'paid') {
    try {
      const { gatewayUrl } = await PaymentService.startPayment(userId, order.orderNumber);
      payment = { gatewayUrl };
    } catch (error) {
      payment = { paymentError: (error as Error).message };
    }
  }

  sendResponse(res, {
    statusCode: created ? 201 : 200,
    message: created ? 'Order placed' : 'Order already placed',
    data: { ...order.toObject(), checkoutId: undefined, ...payment },
  });
});

const switchToCod = catchAsync(async (req, res) => {
  const data = await OrderService.switchToCod(req.user!.userId, orderNumber(req));
  sendResponse(res, {
    statusCode: 200,
    message: 'Payment method changed to cash on delivery',
    data,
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

const trackOrder = catchAsync(async (req, res) => {
  const { orderNumber, phone } = req.body as { orderNumber: string; phone: string };
  const data = await OrderService.trackOrder(orderNumber, phone);
  sendResponse(res, { statusCode: 200, message: 'Order found', data });
});

export const OrderController = {
  trackOrder,
  switchToCod,
  getCheckoutOptions,
  createOrder,
  getMyOrders,
  getMyOrder,
  cancelMyOrder,
};
