// client/src/hooks/useWishlist.ts
// Wishlist for signed-in customers, with optimistic hearts.
// Guests who tap a heart are asked to sign in (and come back to the same page).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { wishlistApi } from '@/api/cart.api';
import { getErrorMessage } from '@/api/axios';
import { selectStatus, useAuthStore } from '@/store/authStore';
import type { ProductSummary } from '@/types/product';

export const wishlistKeys = {
  all: ['wishlist'] as const,
  ids: ['wishlist', 'ids'] as const,
  list: ['wishlist', 'list'] as const,
};

const MUTATION_KEY = ['wishlist', 'change'];

/** Ids of saved products (fills the hearts). Empty for guests. */
export const useWishlistIds = () => {
  const signedIn = useAuthStore(selectStatus) === 'authenticated';
  const query = useQuery({
    queryKey: wishlistKeys.ids,
    queryFn: wishlistApi.ids,
    enabled: signedIn,
  });
  return signedIn ? (query.data ?? []) : [];
};

/** Saved products for the wishlist page */
export const useWishlistProducts = () =>
  useQuery({ queryKey: wishlistKeys.list, queryFn: wishlistApi.get });

interface ToggleVars {
  productId: string;
  title: string;
  save: boolean;
}

export const useToggleWishlist = () => {
  const queryClient = useQueryClient();
  const signedIn = useAuthStore(selectStatus) === 'authenticated';
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationKey: MUTATION_KEY,
    mutationFn: ({ productId, save }: ToggleVars) =>
      save ? wishlistApi.add(productId) : wishlistApi.remove(productId),

    // Update the hearts (and the wishlist page) straight away
    onMutate: async ({ productId, save }) => {
      await queryClient.cancelQueries({ queryKey: wishlistKeys.all });
      const previousIds = queryClient.getQueryData<string[]>(wishlistKeys.ids);
      const previousList = queryClient.getQueryData<{ products: ProductSummary[] }>(
        wishlistKeys.list,
      );
      queryClient.setQueryData<string[]>(wishlistKeys.ids, (ids = []) =>
        save
          ? [productId, ...ids.filter((id) => id !== productId)]
          : ids.filter((id) => id !== productId),
      );
      if (!save) {
        queryClient.setQueryData<{ products: ProductSummary[]; productIds: string[] }>(
          wishlistKeys.list,
          (old) =>
            old && {
              products: old.products.filter((p) => p._id !== productId),
              productIds: old.productIds.filter((id) => id !== productId),
            },
        );
      }
      return { previousIds, previousList };
    },

    onError: (error, _vars, context) => {
      queryClient.setQueryData(wishlistKeys.ids, context?.previousIds);
      queryClient.setQueryData(wishlistKeys.list, context?.previousList);
      toast.error(getErrorMessage(error));
    },

    onSuccess: (productIds) => {
      // Only the last of several quick taps writes the server's answer
      if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) <= 1) {
        queryClient.setQueryData(wishlistKeys.ids, productIds);
      }
    },

    // A newly saved product needs its card data on the wishlist page
    onSettled: (_data, _error, { save }) => {
      if (save) void queryClient.invalidateQueries({ queryKey: wishlistKeys.list });
    },
  });

  return (productId: string, title: string, save: boolean) => {
    if (!signedIn) {
      toast('Sign in to save pieces to your wishlist', {
        action: {
          label: 'Sign in',
          onClick: () => navigate('/login', { state: { from: location } }),
        },
      });
      return;
    }
    mutation.mutate({ productId, title, save });
    if (save) {
      toast.success(`${title} saved to your wishlist`, {
        action: { label: 'View', onClick: () => navigate('/account/wishlist') },
      });
    } else {
      toast(`${title} removed from your wishlist`, {
        action: {
          label: 'Undo',
          onClick: () => mutation.mutate({ productId, title, save: true }),
        },
      });
    }
  };
};
