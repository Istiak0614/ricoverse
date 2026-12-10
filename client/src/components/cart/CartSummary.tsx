// client/src/components/cart/CartSummary.tsx
// Totals + checkout button. Used in the bag drawer footer and the cart page sidebar.
import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import type { Cart } from '@/types/cart';

interface CartSummaryProps {
  cart: Pick<Cart, 'subtotal' | 'itemCount' | 'hasIssues'>;
  /** Where the checkout button goes */
  checkoutHref?: string;
  /** Called when a link is followed, e.g. to close the drawer */
  onNavigate?: () => void;
  /** Drawer shows a "View bag" link under the button */
  showViewBag?: boolean;
  /** Prices are being recalculated */
  isUpdating?: boolean;
  className?: string;
}

const buttonBase =
  'inline-flex h-12 w-full items-center justify-center font-mono text-sm tracking-[0.12em] uppercase transition-colors';

export function CartSummary({
  cart,
  checkoutHref = '/checkout',
  onNavigate,
  showViewBag,
  isUpdating,
  className,
}: CartSummaryProps) {
  const canCheckout = cart.itemCount > 0 && !cart.hasIssues;

  return (
    <div className={cn('space-y-4', className)}>
      <dl className={cn('space-y-2 text-sm transition-opacity', isUpdating && 'opacity-60')}>
        <div className="flex justify-between">
          <dt className="text-ink-soft">
            Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-mono" aria-live="polite">
            {formatPrice(cart.subtotal)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery</dt>
          <dd className="text-ink-soft">Calculated at checkout</dd>
        </div>
      </dl>

      {canCheckout ? (
        <Link
          to={checkoutHref}
          onClick={onNavigate}
          className={cn(buttonBase, 'bg-ink text-paper hover:bg-bronze-dark')}
        >
          Checkout
        </Link>
      ) : (
        <p
          className={cn(buttonBase, 'cursor-not-allowed bg-line text-ink-soft')}
          aria-disabled="true"
        >
          Checkout
        </p>
      )}
      {cart.hasIssues && cart.itemCount > 0 && (
        <p className="text-center text-xs text-error">
          Some items changed. Please review your bag before checkout.
        </p>
      )}

      {showViewBag && (
        <Link
          to="/cart"
          onClick={onNavigate}
          className="block text-center text-sm underline underline-offset-4 hover:text-bronze"
        >
          View bag
        </Link>
      )}
      <p className="text-center text-xs text-muted">
        Cash on delivery, bKash, Nagad and cards accepted
      </p>
    </div>
  );
}
