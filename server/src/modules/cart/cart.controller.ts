// server/src/modules/cart/cart.controller.ts
// Every cart endpoint answers with the whole priced cart, so the client can just replace its copy.
import type { Request } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { CartService } from './cart.service';

const userId = (req: Request) => req.user!.userId;
const line = (req: Request) => ({
  productId: String(req.params.productId),
  sku: String(req.params.sku).toUpperCase(),
});

const getCart = catchAsync(async (req, res) => {
  const data = await CartService.getCart(userId(req));
  sendResponse(res, { statusCode: 200, message: 'Cart fetched', data });
});

const addItem = catchAsync(async (req, res) => {
  const data = await CartService.addItem(userId(req), req.body);
  sendResponse(res, { statusCode: 200, message: 'Added to bag', data });
});

const updateItem = catchAsync(async (req, res) => {
  const { productId, sku } = line(req);
  const data = await CartService.updateItem(userId(req), productId, sku, req.body.quantity);
  sendResponse(res, { statusCode: 200, message: 'Bag updated', data });
});

const removeItem = catchAsync(async (req, res) => {
  const { productId, sku } = line(req);
  const data = await CartService.removeItem(userId(req), productId, sku);
  sendResponse(res, { statusCode: 200, message: 'Removed from bag', data });
});

const clearCart = catchAsync(async (req, res) => {
  const data = await CartService.clearCart(userId(req));
  sendResponse(res, { statusCode: 200, message: 'Bag cleared', data });
});

const merge = catchAsync(async (req, res) => {
  const data = await CartService.mergeGuestItems(userId(req), req.body);
  sendResponse(res, { statusCode: 200, message: 'Bag merged', data });
});

const quote = catchAsync(async (req, res) => {
  const data = await CartService.quote(req.body);
  sendResponse(res, { statusCode: 200, message: 'Bag priced', data });
});

export const CartController = { getCart, addItem, updateItem, removeItem, clearCart, merge, quote };
