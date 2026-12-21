// server/src/modules/coupon/coupon.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { CouponService } from './coupon.service';

const apply = catchAsync(async (req, res) => {
  const data = await CouponService.applyToCart(req.user!.userId, req.body.code);
  sendResponse(res, { statusCode: 200, message: 'Code applied', data });
});

const list = catchAsync(async (_req, res) => {
  sendResponse(res, {
    statusCode: 200,
    message: 'Coupons fetched',
    data: await CouponService.list(),
  });
});

const create = catchAsync(async (req, res) => {
  sendResponse(res, {
    statusCode: 201,
    message: 'Coupon created',
    data: await CouponService.create(req.body),
  });
});

const update = catchAsync(async (req, res) => {
  const data = await CouponService.update(String(req.params.couponId), req.body);
  sendResponse(res, { statusCode: 200, message: 'Coupon updated', data });
});

const remove = catchAsync(async (req, res) => {
  await CouponService.remove(String(req.params.couponId));
  sendResponse(res, { statusCode: 200, message: 'Coupon removed', data: null });
});

export const CouponController = { apply, list, create, update, remove };
