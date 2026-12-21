// client/src/components/orders/OrderSuccessView.tsx
// "Thank you" page right after placing an order.
import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import { AddressText } from '@/components/checkout/AddressCard';
import { formatPrice } from '@/lib/formatPrice';
import type { Order } from '@/types/order';
import { OrderItemsList } from './OrderItemsList';
import { OrderTimeline } from './OrderTimeline';
import { OrderTotals } from './OrderTotals';

const linkButton =
  'inline-flex h-12 items-center justify-center px-8 font-mono text-sm tracking-[0.12em] uppercase transition-colors';

export function OrderSuccessView({ order, eta }: { order: Order; eta?: string | null }) {
  const cod = order.paymentMethod === 'cod';

  return (
    <div className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <CircleCheck className="mx-auto size-12 stroke-[1.25] text-success" aria-hidden="true" />
        <p className="eyebrow mt-6">Order confirmed</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">
          Thank you
          {order.shippingAddress.fullName
            ? `, ${order.shippingAddress.fullName.split(' ')[0]}`
            : ''}
          .
        </h1>
        <p className="mt-4 text-ink-soft">
          Your order <strong className="font-mono text-ink">{order.orderNumber}</strong> is placed.
          {eta && (
            <>
              {' '}
              It should reach you in <strong className="text-ink">{eta}</strong>.
            </>
          )}{' '}
          {cod ? (
            <>
              Please keep <strong className="text-ink">{formatPrice(order.total)}</strong> ready in
              cash for the courier.
            </>
          ) : order.paymentStatus === 'paid' ? (
            <>
              We've received your payment of{' '}
              <strong className="text-ink">{formatPrice(order.total)}</strong>.
            </>
          ) : null}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to={`/account/orders/${order.orderNumber}`}
            className={`${linkButton} bg-ink text-paper hover:bg-bronze-dark`}
          >
            Track your order
          </Link>
          <Link
            to="/shop"
            className={`${linkButton} border border-ink hover:bg-ink hover:text-paper`}
          >
            Continue shopping
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-14 grid max-w-4xl gap-8 md:grid-cols-[1fr_18rem]">
        <section aria-labelledby="success-items" className="bg-paper p-6">
          <h2
            id="success-items"
            className="mb-5 font-mono text-eyebrow tracking-[0.14em] uppercase"
          >
            Your pieces
          </h2>
          <OrderItemsList items={order.items} />
          <div className="mt-6 border-t border-line pt-5">
            <OrderTotals order={order} />
          </div>
        </section>
        <div className="space-y-8">
          <section aria-labelledby="success-address" className="bg-cream p-6">
            <h2
              id="success-address"
              className="mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase"
            >
              Delivering to
            </h2>
            <AddressText address={order.shippingAddress} />
          </section>
          <section aria-labelledby="success-next" className="bg-cream p-6">
            <h2
              id="success-next"
              className="mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase"
            >
              What happens next
            </h2>
            <OrderTimeline order={order} />
          </section>
        </div>
      </div>
    </div>
  );
}
