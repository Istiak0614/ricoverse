// client/src/components/cart/CartLineItem.tsx
// One line in the bag drawer and on the cart page.
import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { QuantityStepper } from '@/components/product/VariantPickers';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import { kindFromCategory, toneFromId } from '@/lib/product';
import { isBuyable, type CartLine } from '@/types/cart';

interface CartLineItemProps {
  line: CartLine;
  onQuantityChange: (line: CartLine, quantity: number) => void;
  onRemove: (line: CartLine) => void;
  /** This line is being saved — controls are disabled */
  isPending?: boolean;
  /** Called when a link is followed, e.g. to close the drawer */
  onNavigate?: () => void;
  /** Bigger picture and spacing on the cart page */
  size?: 'compact' | 'regular';
}

const statusNote = (line: CartLine) => {
  switch (line.status) {
    case 'reduced':
      return `Only ${line.stock} left — we've lowered the quantity from ${line.requestedQuantity}.`;
    case 'out_of_stock':
      return 'Sold out in this size. Remove it to continue.';
    case 'unavailable':
      return 'No longer available. Remove it to continue.';
    default:
      return line.stock <= 3 ? `Only ${line.stock} left` : null;
  }
};

export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
  isPending,
  onNavigate,
  size = 'compact',
}: CartLineItemProps) {
  const buyable = isBuyable(line);
  const onSale = line.unitPrice < line.price;
  const href = line.slug ? `/product/${line.slug}` : undefined;
  const note = statusNote(line);
  const variantLabel = [line.color, line.size].filter(Boolean).join(' · ');
  const regular = size === 'regular';

  return (
    <li
      className={cn(
        'flex gap-4 transition-opacity',
        regular ? 'py-6' : 'py-5',
        isPending && 'opacity-60',
      )}
      aria-busy={isPending || undefined}
    >
      <div
        className={cn(
          'relative shrink-0 overflow-hidden bg-sand',
          regular ? 'aspect-[3/4] w-24 sm:w-28' : 'aspect-[3/4] w-20',
        )}
      >
        <ProductImage
          src={line.image ?? undefined}
          alt=""
          tone={toneFromId(line.productId)}
          kind={kindFromCategory(line.category)}
          className={cn(!buyable && 'opacity-50 grayscale')}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn('font-display leading-snug', regular ? 'text-lg' : 'text-base')}>
              {href ? (
                <Link to={href} onClick={onNavigate} className="hover:text-bronze">
                  {line.title}
                </Link>
              ) : (
                line.title
              )}
            </h3>
            {variantLabel && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                {line.colorHex && (
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rounded-pill border border-line"
                    style={{ backgroundColor: line.colorHex }}
                  />
                )}
                {variantLabel}
              </p>
            )}
          </div>

          <p className="shrink-0 text-right font-mono text-sm">
            {buyable ? (
              <>
                <span className={cn(onSale && 'text-error')}>{formatPrice(line.lineTotal)}</span>
                {line.quantity > 1 && (
                  <span className="block text-xs text-muted">
                    {formatPrice(line.unitPrice)} each
                  </span>
                )}
                {onSale && (
                  <span className="block text-xs text-muted line-through">
                    <span className="sr-only">Was </span>
                    {formatPrice(line.price * line.quantity)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-muted">—</span>
            )}
          </p>
        </div>

        {note && (
          <p
            className={cn(
              'mt-2 flex items-start gap-1.5 text-xs',
              line.status === 'ok' ? 'text-bronze-dark' : 'text-error',
            )}
          >
            {line.status !== 'ok' && (
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            )}
            {note}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {buyable ? (
            <QuantityStepper
              size="sm"
              value={line.quantity}
              max={line.maxQuantity}
              onChange={(quantity) => onQuantityChange(line, quantity)}
              disabled={isPending}
              itemLabel={`${line.title}, ${variantLabel}`}
            />
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => onRemove(line)}
            disabled={isPending}
            className="text-xs text-ink-soft underline underline-offset-4 hover:text-error disabled:opacity-50"
          >
            Remove<span className="sr-only"> {line.title}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
