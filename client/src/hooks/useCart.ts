// client/src/hooks/useCart.ts
// One hook for the bag, whether or not the visitor is signed in:
//   signed in → the cart lives on the server (GET /cart), changes are optimistic
//   guest     → ids + quantities in localStorage, priced by POST /cart/quote
// Components never call cartApi or the guest store directly.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { cartApi, type CartItemRequest } from '@/api/cart.api';
import { getErrorMessage } from '@/api/axios';
import { EMPTY_CART, MAX_QTY_PER_LINE, withQuantity, withTotals } from '@/lib/cart';
import { queryClient } from '@/lib/queryClient';
import { selectStatus, useAuthStore } from '@/store/authStore';
import { useGuestCartStore, type GuestCartItem } from '@/store/guestCartStore';
import { useUiStore } from '@/store/uiStore';
import { isBuyable, lineKey, type Cart, type CartLine, type CartLineKey } from '@/types/cart';
import type { ProductVariant } from '@/types/product';

export const cartKeys = {
  all: ['cart'] as const,
  mine: ['cart', 'mine'] as const,
  quote: (items: GuestCartItem[]) => ['cart', 'quote', items] as const,
};

const MUTATION_KEY = ['cart', 'change'];

/** Guest view = last quote, with quantities/removals from the store applied straight away */
const guestView = (quote: Cart, items: GuestCartItem[]): Cart => {
  const lines = items.flatMap((item) => {
    const line = quote.items.find((l) => lineKey(l) === lineKey(item));
    if (!line) return []; // just added — appears when the new quote arrives
    return item.quantity === line.requestedQuantity ? [line] : [withQuantity(line, item.quantity)];
  });
  return withTotals(lines);
};

export function useCart() {
  const queryClient = useQueryClient();
  const status = useAuthStore(selectStatus);
  const signedIn = status === 'authenticated';
  const checking = status === 'idle' || status === 'loading';
  const guestItems = useGuestCartStore((s) => s.items);
  const merging = useGuestCartStore((s) => s.merging);
  const guest = useGuestCartStore.getState();
  const openBag = useUiStore((s) => s.openBag);

  const mine = useQuery({
    queryKey: cartKeys.mine,
    queryFn: cartApi.get,
    enabled: signedIn && !merging,
  });

  const quote = useQuery({
    queryKey: cartKeys.quote(guestItems),
    queryFn: () => cartApi.quote(guestItems),
    enabled: !signedIn && !checking && guestItems.length > 0,
    // Keep showing the bag while a changed quantity is re-priced
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  let cart: Cart | undefined;
  if (signedIn) cart = mine.data;
  else if (guestItems.length === 0) cart = checking ? undefined : EMPTY_CART;
  else if (quote.data) cart = guestView(quote.data, guestItems);

  // ── Signed-in changes ────────────────────────────────────────
  /** Apply a change to the cached cart at once; the server answer replaces it */
  const optimistic = async (change: (items: CartLine[]) => CartLine[]) => {
    await queryClient.cancelQueries({ queryKey: cartKeys.mine });
    queryClient.setQueryData<Cart>(cartKeys.mine, (old) => old && withTotals(change(old.items)));
  };
  const onServerCart = (next: Cart) => {
    // With several quick clicks, only the last answer is applied (no flicker back)
    if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) <= 1) {
      queryClient.setQueryData(cartKeys.mine, next);
    }
  };
  const onChangeError = (error: unknown) => {
    toast.error(getErrorMessage(error));
    void queryClient.invalidateQueries({ queryKey: cartKeys.mine });
  };

  const addMutation = useMutation({
    mutationKey: MUTATION_KEY,
    mutationFn: cartApi.addItem,
    onSuccess: onServerCart,
  });

  const updateMutation = useMutation({
    mutationKey: MUTATION_KEY,
    mutationFn: cartApi.updateItem,
    onMutate: ({ productId, sku, quantity }: CartItemRequest) =>
      optimistic((items) =>
        items.map((l) =>
          lineKey(l) === lineKey({ productId, sku }) ? withQuantity(l, quantity) : l,
        ),
      ),
    onSuccess: onServerCart,
    onError: onChangeError,
  });

  const removeMutation = useMutation({
    mutationKey: MUTATION_KEY,
    mutationFn: async (lines: CartLineKey[]) => {
      let next: Cart | undefined;
      for (const line of lines) next = await cartApi.removeItem(line);
      return next ?? EMPTY_CART;
    },
    onMutate: (lines) => {
      const keys = new Set(lines.map(lineKey));
      return optimistic((items) => items.filter((l) => !keys.has(lineKey(l))));
    },
    onSuccess: onServerCart,
    onError: onChangeError,
  });

  // ── Actions used by components ───────────────────────────────
  const quantityInBag = (line: CartLineKey) =>
    signedIn
      ? (cart?.items.find((l) => lineKey(l) === lineKey(line))?.quantity ?? 0)
      : (guestItems.find((i) => lineKey(i) === lineKey(line))?.quantity ?? 0);

  /** Product page "Add to bag". Opens the drawer on success. */
  const addItem = async (productId: string, variant: ProductVariant, quantity: number) => {
    const line = { productId, sku: variant.sku };
    const inBag = quantityInBag(line);
    const limit = Math.min(variant.stock, MAX_QTY_PER_LINE);
    if (inBag + quantity > limit) {
      toast.error(
        inBag > 0
          ? `You already have ${inBag} in your bag — the most you can add is ${limit}.`
          : `Only ${limit} left in ${variant.color} / ${variant.size}.`,
      );
      return false;
    }
    if (signedIn) {
      try {
        await addMutation.mutateAsync({ ...line, quantity });
      } catch (error) {
        toast.error(getErrorMessage(error));
        return false;
      }
    } else {
      guest.add({ ...line, quantity });
    }
    openBag();
    return true;
  };

  const setQuantity = (line: CartLine, quantity: number) => {
    if (quantity < 1 || quantity > line.maxQuantity) return;
    if (signedIn) updateMutation.mutate({ productId: line.productId, sku: line.sku, quantity });
    else guest.setQuantity(line, quantity);
  };

  const removeLines = (lines: CartLineKey[]) => {
    if (lines.length === 0) return;
    const keys = lines.map(({ productId, sku }) => ({ productId, sku }));
    if (signedIn) removeMutation.mutate(keys);
    else keys.forEach((line) => guest.remove(line));
  };

  return {
    cart,
    isLoading: cart === undefined && (checking || merging || mine.isPending || quote.isPending),
    isError: signedIn ? mine.isError : quote.isError,
    /** Totals are being recalculated */
    isUpdating: updateMutation.isPending || removeMutation.isPending || quote.isPlaceholderData,
    isAdding: addMutation.isPending,
    isGuest: !signedIn && !checking,
    addItem,
    setQuantity,
    removeLine: (line: CartLine) => removeLines([line]),
    removeUnavailable: () => removeLines((cart?.items ?? []).filter((l) => !isBuyable(l))),
  };
}

/**
 * Call once at the app root. When someone signs in with items in their guest bag,
 * those items are moved into their account cart (POST /cart/merge).
 */
let mergedFor: string | null = null;

export const useCartSync = () => {
  const userId = useAuthStore((s) => s.user?._id);

  useEffect(() => {
    if (!userId) {
      mergedFor = null;
      return;
    }
    const { items, setMerging, clear } = useGuestCartStore.getState();
    if (items.length === 0 || mergedFor === userId) return;
    mergedFor = userId; // StrictMode runs effects twice — merge only once

    setMerging(true);
    void (async () => {
      try {
        // Drop a GET /cart that may have started before the merge
        await queryClient.cancelQueries({ queryKey: cartKeys.mine });
        const cart = await cartApi.merge(items);
        clear();
        queryClient.setQueryData(cartKeys.mine, cart);
        toast.success('Your bag is saved to your account');
      } catch {
        // Keep the guest bag; it will be tried again at the next sign-in
        mergedFor = null;
      } finally {
        setMerging(false);
      }
    })();
  }, [userId]);
};
