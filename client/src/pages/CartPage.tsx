// client/src/pages/CartPage.tsx
// /cart — works for guests too (their bag is kept in the browser).
import { Link, useLocation } from 'react-router';
import { CartView } from '@/components/cart/CartView';
import { Alert } from '@/components/ui/Alert';
import { useCart } from '@/hooks/useCart';

export function CartPage() {
  const bag = useCart();
  const location = useLocation();

  if (bag.isError && !bag.cart) {
    return (
      <div className="container-site py-16">
        <Alert>We couldn't load your bag. Please refresh the page.</Alert>
      </div>
    );
  }

  return (
    <CartView
      cart={bag.cart}
      isLoading={bag.isLoading}
      isUpdating={bag.isUpdating}
      onQuantityChange={bag.setQuantity}
      onRemove={bag.removeLine}
      onRemoveUnavailable={bag.removeUnavailable}
      notice={
        bag.isGuest && (
          <p className="mb-4 bg-cream px-4 py-3 text-sm text-ink-soft">
            <Link
              to="/login"
              state={{ from: location }}
              className="font-medium text-ink underline underline-offset-4"
            >
              Sign in
            </Link>{' '}
            to keep your bag on every device and check out faster.
          </p>
        )
      }
    />
  );
}
