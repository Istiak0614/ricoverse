// client/src/store/guestCartStore.ts
// The bag of a signed-out visitor, kept in localStorage so it survives reloads.
// Only ids and quantities are stored — prices and stock always come from the API
// (POST /cart/quote), so a stale browser can never show an old price.
// After sign-in, useCartSync moves these items into the account and empties this store.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_QTY_PER_LINE } from '@/lib/cart';
import type { CartLineKey } from '@/types/cart';

export interface GuestCartItem extends CartLineKey {
  quantity: number;
}

interface GuestCartState {
  items: GuestCartItem[];
  /** true while the guest bag is being moved into the account (not saved to storage) */
  merging: boolean;
  setMerging: (merging: boolean) => void;
  add: (item: GuestCartItem) => void;
  setQuantity: (line: CartLineKey, quantity: number) => void;
  remove: (line: CartLineKey) => void;
  clear: () => void;
}

const same = (a: CartLineKey, b: CartLineKey) => a.productId === b.productId && a.sku === b.sku;

export const useGuestCartStore = create<GuestCartState>()(
  persist(
    (set) => ({
      items: [],
      merging: false,
      setMerging: (merging) => set({ merging }),
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => same(i, item));
          if (!existing) return { items: [...s.items, item] };
          return {
            items: s.items.map((i) =>
              same(i, item)
                ? { ...i, quantity: Math.min(i.quantity + item.quantity, MAX_QTY_PER_LINE) }
                : i,
            ),
          };
        }),
      setQuantity: (line, quantity) =>
        set((s) => ({ items: s.items.map((i) => (same(i, line) ? { ...i, quantity } : i)) })),
      remove: (line) => set((s) => ({ items: s.items.filter((i) => !same(i, line)) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'ricoverse-bag',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
