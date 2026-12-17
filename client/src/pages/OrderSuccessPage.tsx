// client/src/pages/OrderSuccessPage.tsx
// /checkout/success/:orderNumber — shown once right after placing an order.
import { Navigate, useParams } from 'react-router';
import { OrderSuccessView } from '@/components/orders/OrderSuccessView';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCheckoutOptions, useMyOrder } from '@/hooks/useOrders';

export function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const order = useMyOrder(orderNumber);
  const options = useCheckoutOptions();

  if (order.isError) return <Navigate to="/account/orders" replace />;
  if (!order.data) {
    return (
      <div className="container-site py-16" aria-busy="true">
        <Skeleton className="mx-auto h-40 max-w-2xl" />
      </div>
    );
  }

  const method = options.data?.shippingMethods.find((m) => m.id === order.data.shippingMethod);
  return <OrderSuccessView order={order.data} eta={method?.eta[order.data.shippingZone]} />;
}
