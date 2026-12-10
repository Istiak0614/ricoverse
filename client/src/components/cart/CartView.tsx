// client/src/components/cart/CartView.tsx
// The full cart page (/cart). Props only, so it runs on mock data or the API.
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { isBuyable, lineKey, type Cart, type CartLine } from '@/types/cart';
import { CartLineItem } from './CartLineItem';
import { CartSummary } from './CartSummary';

interface CartViewProps {
  cart?: Cart;
  isLoading?: boolean;
  isUpdating?: boolean;
  pendingLines?: string[];
  onQuantityChange: (line: CartLine, quantity: number) => void;
  onRemove: (line: CartLine) => void;
  /** Remove every sold-out / unavailable line at once */
  onRemoveUnavailable?: () => void;
  /** Shown above the list for guests, e.g. "Sign in to save your bag" */
  notice?: React.ReactNode;
}

export function CartView({
  cart,
  isLoading,
  isUpdating,
  pendingLines = [],
  onQuantityChange,
  onRemove,
  onRemoveUnavailable,
  notice,
}: CartViewProps) {
  const lines = cart?.items ?? [];
  const blocked = lines.filter((l) => !isBuyable(l)).length;

  return (
    <div className="container-site py-10 lg:py-14">
      <p className="eyebrow">Shopping bag</p>
      <h1 className="mt-2 text-4xl">
        Your bag
        {cart && cart.itemCount > 0 && (
          <span className="ml-3 font-mono text-base text-muted">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </h1>

      {isLoading ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]" aria-busy="true">
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="aspect-[3/4] w-28" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-56 w-full" />
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-10 border border-line bg-paper">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your bag is empty"
            description="Find something you love — it will wait here until you're ready."
            action={
              <Link
                to="/shop?sort=newest"
                className="inline-flex h-11 items-center bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
              >
                Shop new arrivals
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            {notice}
            {cart?.hasIssues && (
              <Alert tone="warning" className="mb-4">
                <span>
                  Some items in your bag changed since you added them.
                  {blocked > 0 && onRemoveUnavailable && (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={onRemoveUnavailable}
                        className="font-medium underline underline-offset-4"
                      >
                        Remove{' '}
                        {blocked === 1 ? 'the unavailable item' : `${blocked} unavailable items`}
                      </button>
                    </>
                  )}
                </span>
              </Alert>
            )}
            <ul
              className="divide-y divide-line border-y border-line"
              aria-label="Items in your bag"
            >
              {lines.map((line) => (
                <CartLineItem
                  key={lineKey(line)}
                  line={line}
                  size="regular"
                  onQuantityChange={onQuantityChange}
                  onRemove={onRemove}
                  isPending={pendingLines.includes(lineKey(line))}
                />
              ))}
            </ul>
            <Link
              to="/shop"
              className="mt-6 inline-block text-sm underline underline-offset-4 hover:text-bronze"
            >
              ← Continue shopping
            </Link>
          </div>

          {cart && (
            <aside
              aria-label="Order summary"
              className="h-fit bg-cream p-6 lg:sticky lg:top-[calc(var(--header-height)+2rem)]"
            >
              <h2 className="mb-5 font-mono text-eyebrow tracking-[0.14em] uppercase">
                Order summary
              </h2>
              <CartSummary cart={cart} isUpdating={isUpdating} />
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
