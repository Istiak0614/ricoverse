// client/src/components/wishlist/WishlistProvider.tsx
// Gives every ProductCard and the product page a working heart (see WishlistContext).
import { useMemo, type ReactNode } from 'react';
import { WishlistContext, type WishlistControls } from '@/components/product/WishlistContext';
import { useToggleWishlist, useWishlistIds } from '@/hooks/useWishlist';

export function WishlistProvider({ children }: { children: ReactNode }) {
  const ids = useWishlistIds();
  const toggle = useToggleWishlist();

  const value = useMemo<WishlistControls>(() => {
    const saved = new Set(ids);
    return {
      isSaved: (id) => saved.has(id),
      toggle: (id, title) => toggle(id, title, !saved.has(id)),
    };
  }, [ids, toggle]);

  return <WishlistContext value={value}>{children}</WishlistContext>;
}
