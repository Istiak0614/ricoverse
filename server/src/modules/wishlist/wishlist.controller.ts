// server/src/modules/wishlist/wishlist.controller.ts
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { WishlistService } from './wishlist.service';

const getWishlist = catchAsync(async (req, res) => {
  const data = await WishlistService.getWishlist(req.user!.userId);
  sendResponse(res, { statusCode: 200, message: 'Wishlist fetched', data });
});

const getIds = catchAsync(async (req, res) => {
  const data = await WishlistService.getIds(req.user!.userId);
  sendResponse(res, { statusCode: 200, message: 'Wishlist fetched', data });
});

const add = catchAsync(async (req, res) => {
  const data = await WishlistService.addProduct(req.user!.userId, String(req.params.productId));
  sendResponse(res, { statusCode: 200, message: 'Saved to wishlist', data });
});

const remove = catchAsync(async (req, res) => {
  const data = await WishlistService.removeProduct(req.user!.userId, String(req.params.productId));
  sendResponse(res, { statusCode: 200, message: 'Removed from wishlist', data });
});

export const WishlistController = { getWishlist, getIds, add, remove };
