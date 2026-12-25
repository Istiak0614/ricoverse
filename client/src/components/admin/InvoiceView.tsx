// client/src/components/admin/InvoiceView.tsx
// Printable invoice / packing slip for one order (CR-3). A4 or A5, black on white, no app chrome.
// "slip" leaves the prices out — the version that goes inside the parcel for a gift or COD
// order — but always shows what the courier must collect.
import { Logo } from '@/components/Logo';
import { SHOP_INFO } from '@/lib/contact';
import { formatDate } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '@/lib/orderStatus';
import type { Order } from '@/types/order';

export type InvoiceKind = 'invoice' | 'slip';

type InvoiceOrder = Pick<
  Order,
  | 'orderNumber'
  | 'createdAt'
  | 'items'
  | 'shippingAddress'
  | 'shippingMethod'
  | 'subtotal'
  | 'shippingFee'
  | 'discount'
  | 'coupon'
  | 'total'
  | 'paymentMethod'
  | 'paymentStatus'
  | 'note'
>;

export function InvoiceView({ order, kind }: { order: InvoiceOrder; kind: InvoiceKind }) {
  const a = order.shippingAddress;
  const codDue = order.paymentMethod === 'cod' && order.paymentStatus !== 'paid';
  const prices = kind === 'invoice';
  return (
    <article className="invoice mx-auto max-w-[48rem] bg-paper p-8 text-sm text-ink sm:p-12">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-ink pb-6">
        <div>
          <Logo className="h-8" />
          <p className="mt-2 text-xs text-ink-soft">{SHOP_INFO.tagline}</p>
          <p className="text-xs text-ink-soft">
            {SHOP_INFO.city}
            {SHOP_INFO.phone && ` · ${SHOP_INFO.phone}`}
            {SHOP_INFO.website && ` · ${SHOP_INFO.website}`}
          </p>
        </div>
        <div className="text-right">
          <h1 className="font-display text-3xl">{prices ? 'Invoice' : 'Packing slip'}</h1>
          <p className="mt-1 font-mono">{order.orderNumber}</p>
          <p className="text-ink-soft">{formatDate(order.createdAt)}</p>
        </div>
      </header>

      <section className="grid gap-6 border-b border-line py-6 sm:grid-cols-2">
        <div>
          <h2 className="font-mono text-[0.6875rem] tracking-[0.12em] text-ink-soft uppercase">
            Deliver to
          </h2>
          <p className="mt-2 text-base font-medium">{a.fullName}</p>
          <p className="font-mono">{a.phone}</p>
          <p>{a.addressLine}</p>
          <p>
            {a.area}, {a.district}
          </p>
        </div>
        <div className="sm:text-right">
          <h2 className="font-mono text-[0.6875rem] tracking-[0.12em] text-ink-soft uppercase">
            Delivery & payment
          </h2>
          <p className="mt-2">
            {order.shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery'}
          </p>
          <p>
            {PAYMENT_METHOD_LABEL[order.paymentMethod]} ·{' '}
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </p>
          {codDue && (
            <p className="mt-3 inline-block border-2 border-ink px-3 py-1.5 text-base font-semibold">
              Collect {formatPrice(order.total)} cash
            </p>
          )}
        </div>
      </section>

      <table className="mt-6 w-full text-left">
        <caption className="sr-only">Items</caption>
        <thead>
          <tr className="border-b border-ink font-mono text-[0.6875rem] tracking-[0.12em] text-ink-soft uppercase">
            <th scope="col" className="py-2">
              Item
            </th>
            <th scope="col" className="py-2">
              Size / colour
            </th>
            <th scope="col" className="py-2 text-right">
              Qty
            </th>
            {prices && (
              <>
                <th scope="col" className="py-2 text-right">
                  Price
                </th>
                <th scope="col" className="py-2 text-right">
                  Total
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {order.items.map((item) => (
            <tr key={item.sku}>
              <td className="py-3 pr-3">
                {item.title}
                <span className="block font-mono text-xs text-muted">{item.sku}</span>
              </td>
              <td className="py-3 pr-3">
                {item.size} / {item.color}
              </td>
              <td className="py-3 text-right font-mono">{item.quantity}</td>
              {prices && (
                <>
                  <td className="py-3 text-right font-mono">{formatPrice(item.unitPrice)}</td>
                  <td className="py-3 text-right font-mono">{formatPrice(item.lineTotal)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {prices && (
        <dl className="mt-6 ml-auto w-full max-w-xs space-y-1.5 border-t border-ink pt-4">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt>Discount{order.coupon && ` (${order.coupon.code})`}</dt>
              <dd className="font-mono">−{formatPrice(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd className="font-mono">
              {order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="font-mono">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      )}

      {order.note && (
        <p className="mt-6 border border-line p-3">
          <span className="font-medium">Customer note:</span> {order.note}
        </p>
      )}

      <footer className="mt-10 border-t border-line pt-4 text-center text-xs text-ink-soft">
        Thank you for shopping with {SHOP_INFO.name}. Exchange or return within 7 days of delivery,
        unworn with tags.
        {SHOP_INFO.phone && ` Questions? WhatsApp ${SHOP_INFO.phone}.`}
      </footer>
    </article>
  );
}
