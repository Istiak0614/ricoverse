// client/src/components/orders/TrackOrderView.tsx
// "Track my order" without signing in (CR-3): order number + delivery phone → where it is.
import { zodResolver } from '@hookform/resolvers/zod';
import { PackageSearch } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatDate } from '@/lib/formatDate';
import { trackSchema, type TrackValues } from '@/lib/validations/track';
import type { TrackedOrder } from '@/types/order';
import { OrderItemsList } from './OrderItemsList';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderTimeline } from './OrderTimeline';
import { OrderTotals } from './OrderTotals';

interface TrackOrderViewProps {
  defaultValues?: Partial<TrackValues>;
  onSubmit: (values: TrackValues) => void;
  isLoading?: boolean;
  error?: string | null;
  order?: TrackedOrder | null;
  /** Link to WhatsApp with the order number filled in, if the shop has a number */
  helpHref?: string | null;
}

export function TrackOrderView({
  defaultValues,
  onSubmit,
  isLoading,
  error,
  order,
  helpHref,
}: TrackOrderViewProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackValues>({
    resolver: zodResolver(trackSchema),
    defaultValues: { orderNumber: '', phone: '', ...defaultValues },
  });

  return (
    <div className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Orders</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Track my order</h1>
        <p className="mt-3 text-ink-soft">
          Enter your order number (it's in your confirmation, e.g. RV-261210-K7QF) and the phone
          number you gave for delivery.
        </p>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
        >
          <Input
            label="Order number"
            autoCapitalize="characters"
            placeholder="RV-261210-K7QF"
            error={errors.orderNumber?.message}
            {...register('orderNumber')}
          />
          <Input
            label="Delivery phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Button type="submit" isLoading={isLoading} className="sm:mt-7">
            Track
          </Button>
        </form>

        {error && (
          <Alert className="mt-6">
            {error}
            {helpHref && (
              <>
                {' '}
                <a href={helpHref} target="_blank" rel="noopener noreferrer" className="underline">
                  Ask us on WhatsApp
                </a>
              </>
            )}
          </Alert>
        )}

        {order ? (
          <section aria-labelledby="tracked-title" className="mt-10 space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
              <div>
                <h2 id="tracked-title" className="font-mono text-lg">
                  {order.orderNumber}
                </h2>
                <p className="text-sm text-ink-soft">
                  Placed {formatDate(order.createdAt)} · for {order.firstName}, {order.district}
                </p>
              </div>
              <OrderStatusBadge status={order.orderStatus} />
            </div>
            <OrderTimeline order={order} />
            <div className="grid gap-8 md:grid-cols-[1fr_16rem]">
              <OrderItemsList items={order.items} />
              <OrderTotals order={order} />
            </div>
            <p className="text-sm text-ink-soft">
              Have an account?{' '}
              <Link to="/account/orders" className="underline underline-offset-4">
                See all your orders
              </Link>
            </p>
          </section>
        ) : (
          !error && (
            <div className="mt-12 flex items-center gap-4 border border-dashed border-line p-6 text-sm text-ink-soft">
              <PackageSearch className="size-8 shrink-0 text-taupe" aria-hidden="true" />
              Your order's progress — prepared, on the way, delivered — will show here.
            </div>
          )
        )}
      </div>
    </div>
  );
}
