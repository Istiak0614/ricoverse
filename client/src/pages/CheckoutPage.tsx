// client/src/pages/CheckoutPage.tsx
// /checkout (signed in). Guests are sent to sign in first; their bag is merged into the account.
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { getErrorCode, getErrorMessage } from '@/api/axios';
import { CheckoutView, type PlaceOrderValues } from '@/components/checkout/CheckoutView';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { cartKeys, useCart } from '@/hooks/useCart';
import { orderKeys, useAddresses, useCheckoutOptions, usePlaceOrder } from '@/hooks/useOrders';
import { formatPhone } from '@/lib/user';
import { selectUser, useAuthStore } from '@/store/authStore';
import type { PlaceOrderRequest } from '@/types/order';

const toRequest = (checkoutId: string, v: PlaceOrderValues): PlaceOrderRequest => ({
  checkoutId,
  ...(v.addressId === 'new'
    ? { address: v.address, saveAddress: v.saveAddress }
    : { addressId: v.addressId }),
  shippingMethod: v.shippingMethod,
  paymentMethod: v.paymentMethod,
  note: v.note || undefined,
  expectedTotal: v.expectedTotal,
});

function CheckoutSkeleton() {
  return (
    <div className="container-site grid gap-12 py-14 lg:grid-cols-[1fr_24rem]" aria-busy="true">
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Skeleton className="h-80 w-full" />
    </div>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore(selectUser);
  const bag = useCart();
  const options = useCheckoutOptions();
  const addresses = useAddresses();
  const placeOrder = usePlaceOrder();
  // One id per visit: pressing "Place order" twice can never create two orders
  const [checkoutId] = useState(() => crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  // true from the moment the order is placed, so the emptied bag doesn't bounce us to /cart
  const [placed, setPlaced] = useState(false);

  if (bag.isLoading || options.isPending || addresses.isPending) return <CheckoutSkeleton />;

  if (options.isError || addresses.isError) {
    return (
      <div className="container-site py-16">
        <Alert>{getErrorMessage(options.error ?? addresses.error)}</Alert>
      </div>
    );
  }

  const cart = bag.cart;
  // Nothing to buy → back to the bag (but not right after placing, while we navigate away)
  if (!placed && (!cart || cart.items.length === 0)) return <Navigate to="/cart" replace />;
  if (!cart) return <CheckoutSkeleton />;

  if (cart.hasIssues) {
    return (
      <div className="container-site py-16">
        <Alert tone="warning">
          <span>
            Some items in your bag changed since you added them.{' '}
            <Link to="/cart" className="font-medium underline underline-offset-4">
              Review your bag
            </Link>{' '}
            before checking out.
          </span>
        </Alert>
      </div>
    );
  }

  const onPlaceOrder = (values: PlaceOrderValues) => {
    setError(null);
    placeOrder.mutate(toRequest(checkoutId, values), {
      onSuccess: (order) => {
        setPlaced(true);
        if (order.gatewayUrl) {
          // Online payment: off to SSLCommerz. They come back to /checkout/payment/:orderNumber
          window.location.assign(order.gatewayUrl);
          return;
        }
        if (order.paymentError) {
          // Order is saved but the gateway couldn't be reached → retry from the result page
          navigate(`/checkout/payment/${order.orderNumber}?status=failed`, {
            replace: true,
            state: { error: order.paymentError },
          });
          return;
        }
        navigate(`/checkout/success/${order.orderNumber}`, { replace: true });
      },
      onError: (err) => {
        const code = getErrorCode(err);
        if (code === 'CART_CHANGED' || code === 'CART_EMPTY') {
          void queryClient.invalidateQueries({ queryKey: cartKeys.all });
          toast.error(getErrorMessage(err));
          navigate('/cart');
          return;
        }
        if (code === 'TOTAL_CHANGED') {
          // Fresh prices and fees; the summary updates and the customer confirms again
          void queryClient.invalidateQueries({ queryKey: cartKeys.all });
          void queryClient.invalidateQueries({ queryKey: orderKeys.options });
        }
        setError(getErrorMessage(err));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  };

  return (
    <CheckoutView
      cart={cart}
      options={options.data}
      addresses={addresses.data}
      onPlaceOrder={onPlaceOrder}
      isPlacing={placeOrder.isPending || placed}
      error={error && <Alert>{error}</Alert>}
      defaults={{
        fullName: user?.name ?? '',
        phone: user?.phone ? formatPhone(user.phone).replace('-', '') : '',
      }}
    />
  );
}
