// client/src/pages/account/WishlistPage.tsx
// /account/wishlist — saved pieces. Removing has an "Undo" in the toast.
import { WishlistView } from '@/components/wishlist/WishlistView';
import { Alert } from '@/components/ui/Alert';
import { useToggleWishlist, useWishlistProducts } from '@/hooks/useWishlist';
import { getErrorMessage } from '@/api/axios';

export function WishlistPage() {
  const wishlist = useWishlistProducts();
  const toggle = useToggleWishlist();

  if (wishlist.isError) return <Alert>{getErrorMessage(wishlist.error)}</Alert>;

  return (
    <WishlistView
      products={wishlist.data?.products ?? []}
      isLoading={wishlist.isPending}
      onRemove={(product) => toggle(product._id, product.title, false)}
    />
  );
}
