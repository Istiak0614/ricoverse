// server/src/modules/review/review.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { ReviewService } from './review.service';
import { ReviewValidation } from './review.validation';

const list = catchAsync(async (req, res) => {
  const query = ReviewValidation.list.shape.query.parse(req.query);
  const { data, meta } = await ReviewService.listForProduct(
    String(req.params.productId),
    query,
    req.user?.userId,
  );
  sendResponse(res, { statusCode: 200, message: 'Reviews fetched', data, meta });
});

const mine = catchAsync(async (req, res) => {
  const data = await ReviewService.getMine(req.user!.userId, String(req.params.productId));
  sendResponse(res, { statusCode: 200, message: 'Review status fetched', data });
});

const create = catchAsync(async (req, res) => {
  const data = await ReviewService.create(req.user!.userId, req.body);
  sendResponse(res, { statusCode: 201, message: 'Thanks for your review', data });
});

const update = catchAsync(async (req, res) => {
  const data = await ReviewService.update(req.user!.userId, String(req.params.reviewId), req.body);
  sendResponse(res, { statusCode: 200, message: 'Review updated', data });
});

const remove = catchAsync(async (req, res) => {
  await ReviewService.remove(req.user!.userId, String(req.params.reviewId));
  sendResponse(res, { statusCode: 200, message: 'Review deleted', data: null });
});

export const ReviewController = { list, mine, create, update, remove };
