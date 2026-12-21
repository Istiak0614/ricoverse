// client/src/components/checkout/CheckoutSummary.tsx
// Right-hand column of checkout: what's in the bag, the money, and the Place order button.
import { Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/formatPrice';
import { kindFromCategory, toneFromId } from '@/lib/product';
import { lineKey, type Cart } from '@/types/cart';

interface CheckoutSummaryProps {
  cart: Cart;
  /** null = not known yet (no address chosen) */
  shippingFee: number | null;
  discount?: number;
  isPlacing?: boolean;
  /** The submit button belongs to this form */
  formId: string;
  /** "Place order" (cash on delivery) or "Continue to payment" (online) */
  online?: boolean;
  /** Promo code field (WEB-11) */
  couponSlot?: ReactNode;
  /** Code shown next to the discount, e.g. WELCOME10 */
  couponCode?: string;
}

export function CheckoutSummary({
  cart,
  shippingFee,
  discount = 0,
  isPlacing,
  formId,
  online,
  couponSlot,
  couponCode,
}: CheckoutSummaryProps) {
  const total = cart.subtotal + (shippingFee ?? 0) - discount;

  return (
    <div className="space-y-6">
      <ul className="space-y-4" aria-label="Items in your order">
        {cart.items.map((line) => (
          <li key={lineKey(line)} className="flex gap-3">
            <div className="relative aspect-[3/4] w-14 shrink-0 bg-sand">
              <ProductImage
                src={line.image ?? undefined}
                alt=""
                tone={toneFromId(line.productId)}
                kind={kindFromCategory(line.category)}
              />
              <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-pill bg-ink font-mono text-[0.625rem] text-paper">
                <span className="sr-only">Quantity </span>
                {line.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-display">{line.title}</p>
              <p className="text-xs text-muted">
                {line.color} · {line.size}
              </p>
            </div>
            <p className="font-mono text-sm">{formatPrice(line.lineTotal)}</p>
          </li>
        ))}
      </ul>

      {couponSlot && <div className="border-t border-line pt-5">{couponSlot}</div>}

      <dl className="space-y-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd className="font-mono">{formatPrice(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery</dt>
          <dd className="font-mono">
            {shippingFee === null ? (
              <span className="font-sans text-ink-soft">Add an address</span>
            ) : shippingFee === 0 ? (
              <span className="text-success">Free</span>
            ) : (
              formatPrice(shippingFee)
            )}
          </dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-success">
            <dt>Discount{couponCode && <span className="font-mono"> ({couponCode})</span>}</dt>
            <dd className="font-mono">−{formatPrice(discount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-medium">Total</dt>
          <dd className="font-mono text-lg" aria-live="polite">
            {formatPrice(total)}
          </dd>
        </div>
      </dl>

      <Button type="submit" form={formId} size="lg" fullWidth isLoading={isPlacing}>
        {isPlacing
          ? online
            ? 'Taking you to SSLCommerz'
            : 'Placing your order'
          : `${online ? 'Continue to payment' : 'Place order'} · ${formatPrice(total)}`}
      </Button>
      <p className="flex items-start gap-2 text-xs text-muted">
        <Lock className="mt-px size-3.5 shrink-0" aria-hidden="true" />
        <span>
          By placing your order you agree to our{' '}
          <Link to="/terms" className="underline underline-offset-4">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/returns" className="underline underline-offset-4">
            7-day returns policy
          </Link>
          .
        </span>
      </p>
    </div>
  );
}
