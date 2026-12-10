// client/src/components/layout/BagDrawer.tsx
// The shopping bag slide-in. Purely visual: the cart data and actions come in as props
// (from useCart in the Header), so it can also be shown with mock data in /styleguide.
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router';
import { CartLineItem } from '@/components/cart/CartLineItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { lineKey, type Cart, type CartLine } from '@/types/cart';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  cart?: Cart;
  isLoading?: boolean;
  /** Prices are being recalculated after a change */
  isUpdating?: boolean;
  /** lineKey() of lines being saved */
  pendingLines?: string[];
  onQuantityChange?: (line: CartLine, quantity: number) => void;
  onRemove?: (line: CartLine) => void;
}

const noop = () => {};

export function BagDrawer({
  open,
  onClose,
  cart,
  isLoading,
  isUpdating,
  pendingLines = [],
  onQuantityChange = noop,
  onRemove = noop,
}: BagDrawerProps) {
  const lines = cart?.items ?? [];
  const title = cart && cart.itemCount > 0 ? `Your bag (${cart.itemCount})` : 'Your bag';

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      side="right"
      footer={
        cart && lines.length > 0 ? (
          <CartSummary cart={cart} onNavigate={onClose} showViewBag isUpdating={isUpdating} />
        ) : undefined
      }
    >
      {isLoading ? (
        <div className="space-y-6 p-5" aria-busy="true" aria-label="Loading your bag">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="aspect-[3/4] w-20" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag />}
          title="Your bag is empty"
          description="Pieces you add will wait here for you."
          action={
            <Link
              to="/shop?sort=newest"
              onClick={onClose}
              className="inline-flex h-11 items-center bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
            >
              Shop new arrivals
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-line px-5" aria-label="Items in your bag">
          {lines.map((line) => (
            <CartLineItem
              key={lineKey(line)}
              line={line}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
              isPending={pendingLines.includes(lineKey(line))}
              onNavigate={onClose}
            />
          ))}
        </ul>
      )}
    </Drawer>
  );
}
