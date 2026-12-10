// server/src/modules/wishlist/wishlist.validation.ts
import { z } from 'zod';
import { objectId } from '../../utils/zod';

export const WishlistValidation = {
  product: z.object({ params: z.object({ productId: objectId('product id') }) }),
};
