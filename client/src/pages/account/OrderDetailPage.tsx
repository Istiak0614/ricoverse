// client/src/pages/account/OrderDetailPage.tsx
// /account/orders/:orderNumber — tracking and details; cancel while still pending.
import { useParams } from 'react-router';
import { getErrorMessage, getErrorStatus } from '@/api/axios';
import { OrderDetailView } from '@/components/orders/OrderDetailView';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useCancelOrder,
  useCheckoutOptions,
  useMyOrder,
  useStartPayment,
  useSwitchToCod,
} from '@/hooks/useOrders';
import { paymentMinutesLeft } from '@/lib/orderStatus';

export function OrderDetailPage() {
  const { orderNumber } = useParams();
  const order = useMyOrder(orderNumber?.toUpperCase());
  const cancel = useCancelOrder();
  const options = useCheckoutOptions();
  const startPayment = useStartPayment();
  const switchToCod = useSwitchToCod();

  if (order.isError) {
    const notFound = [400, 404].includes(getErrorStatus(order.error) ?? 0);
    return (
      <Alert>
        {notFound ? `We couldn't find order ${orderNumber}.` : getErrorMessage(order.error)}
      </Alert>
    );
  }
  if (!order.data) return <Skeleton className="h-96 w-full" />;

  return (
    <>
      <title>{`Order ${order.data.orderNumber} — RICOVERSE`}</title>
      <OrderDetailView
        order={order.data}
        onCancel={(reason) => cancel.mutate({ orderNumber: order.data.orderNumber, reason })}
        isCancelling={cancel.isPending}
        payment={{
          minutesLeft: paymentMinutesLeft(
            order.data.updatedAt,
            options.data?.paymentTimeoutMinutes ?? 30,
          ),
          onPayNow: () => startPayment.mutate(order.data.orderNumber),
          onSwitchToCod: () => switchToCod.mutate(order.data.orderNumber),
          isPaying: startPayment.isPending || startPayment.isSuccess,
          isSwitching: switchToCod.isPending,
          error: startPayment.error ? getErrorMessage(startPayment.error) : null,
        }}
      />
    </>
  );
}
