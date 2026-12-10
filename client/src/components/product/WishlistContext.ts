// client/src/components/product/WishlistContext.ts
// Lets every ProductCard (home, shop, related…) show a wishlist heart without passing
// props through each grid. Integration provides the real value in MainLayout (WEB-6);
// without a provider, cards simply show no heart.
import { createContext, useContext } from 'react';

export interface WishlistControls {
  isSaved: (productId: string) => boolean;
  /** Save or un-save. `title` is used in the toast / screen-reader message. */
  toggle: (productId: string, title: string) => void;
}

export const WishlistContext = createContext<WishlistControls | null>(null);

export const useWishlistControls = () => useContext(WishlistContext);
