// client/src/pages/PaymentResultPage.tsx
// /checkout/payment/:orderNumber?status=paid|failed|cancelled|pending
// SSLCommerz sends customers here (through the API, which settles the payment first).
// The order from the API is the truth; ?status only says what to show while we look.
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { OrderSuccessView } from '@/components/orders/OrderSuccessView';
import { PaymentResultView } from '@/components/orders/PaymentResultView';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  orderKeys,
  useCheckoutOptions,
  useMyOrder,
  useStartPayment,
  useSwitchToCod,
} from '@/hooks/useOrders';
import { paymentMinutesLeft } from '@/lib/orderStatus';
import type { PaymentOutcome } from '@/types/order';

const OUTCOMES: PaymentOutcome[] = ['paid', 'failed', 'cancelled', 'pending'];
const POLL_MS = 2000;
const SLOW_AFTER_MS = 30_000;

export function PaymentResultPage() {
  const { orderNumber } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const status = params.get('status') as PaymentOutcome | null;
  const outcome: PaymentOutcome = status && OUTCOMES.includes(status) ? status : 'pending';

  // While SSLCommerz is still confirming, check the order every 2 seconds (for 30 s)
  const [slow, setSlow] = useState(false);
  const waiting = outcome === 'paid' || outcome === 'pending';
  const order = useMyOrder(orderNumber, (query) =>
    waiting && !slow && query.state.data?.paymentStatus === 'pending' ? POLL_MS : false,
  );
  const options = useCheckoutOptions();
  const startPayment = useStartPayment();
  const switchToCod = useSwitchToCod();

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  // A paid order changes the lists too
  const paid = order.data?.paymentStatus === 'paid';
  useEffect(() => {
    if (paid) void queryClient.invalidateQueries({ queryKey: orderKeys.all });
  }, [paid, queryClient]);

  if (order.isError) return <Navigate to="/account/orders" replace />;
  if (!order.data) {
    return (
      <div className="container-site py-16" aria-busy="true">
        <Skeleton className="mx-auto h-40 max-w-2xl" />
      </div>
    );
  }

  const o = order.data;
  if (paid) {
    const method = options.data?.shippingMethods.find((m) => m.id === o.shippingMethod);
    return <OrderSuccessView order={o} eta={method?.eta[o.shippingZone]} />;
  }

  const gatewayError = (location.state as { error?: string } | null)?.error;
  return (
    <PaymentResultView
      order={o}
      // "paid" in the URL but not confirmed yet → keep showing "confirming"
      outcome={outcome === 'paid' ? 'pending' : outcome}
      slow={slow}
      minutesLeft={paymentMinutesLeft(o.updatedAt, options.data?.paymentTimeoutMinutes ?? 30)}
      onPayNow={() => startPayment.mutate(o.orderNumber)}
      onSwitchToCod={() =>
        switchToCod.mutate(o.orderNumber, {
          onSuccess: () => navigate(`/checkout/success/${o.orderNumber}`, { replace: true }),
        })
      }
      isPaying={startPayment.isPending || startPayment.isSuccess}
      isSwitching={switchToCod.isPending}
      error={startPayment.error ? getErrorMessage(startPayment.error) : (gatewayError ?? null)}
    />
  );
}
