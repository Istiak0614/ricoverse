// client/src/pages/TrackOrderPage.tsx — /track-order (CR-3)
// ?order=RV-… fills in the order number. The phone is always typed — never put in the address.
import { useMutation } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { orderApi } from '@/api/order.api';
import { TrackOrderView } from '@/components/orders/TrackOrderView';
import { whatsappLink } from '@/lib/contact';
import type { TrackValues } from '@/lib/validations/track';

export function TrackOrderPage() {
  const [params, setParams] = useSearchParams();
  const defaults = { orderNumber: params.get('order') ?? '', phone: '' };
  const track = useMutation({ mutationFn: (v: TrackValues) => orderApi.track(v) });

  const submit = (values: TrackValues) => {
    // Keep the order number in the address bar (handy to bookmark) — never the phone
    setParams({ order: values.orderNumber }, { replace: true });
    track.mutate(values);
  };

  const number = track.variables?.orderNumber ?? defaults.orderNumber;
  return (
    <TrackOrderView
      defaultValues={defaults}
      onSubmit={submit}
      isLoading={track.isPending}
      error={track.isError ? getErrorMessage(track.error) : null}
      order={track.data ?? null}
      helpHref={whatsappLink(
        number
          ? `Hi! Can you help me find my order ${number}?`
          : 'Hi! Can you help me find my order?',
      )}
    />
  );
}
