// client/src/components/checkout/DeliveryMethodPicker.tsx
import { formatPrice } from '@/lib/formatPrice';
import type { ShippingQuote } from '@/lib/shipping';
import type { ShippingMethod } from '@/types/order';
import { OptionCard } from './OptionCard';

interface DeliveryMethodPickerProps {
  /** null until an address (and so a zone) is chosen */
  quotes: ShippingQuote[] | null;
  value: ShippingMethod;
  onChange: (method: ShippingMethod) => void;
  subtotal: number;
}

export function DeliveryMethodPicker({
  quotes,
  value,
  onChange,
  subtotal,
}: DeliveryMethodPickerProps) {
  if (!quotes) {
    return (
      <p className="text-sm text-ink-soft">Choose a delivery address to see delivery options.</p>
    );
  }

  return (
    <div className="space-y-3" role="radiogroup" aria-label="Delivery method">
      {quotes.map((q) => {
        const offered = q.fee !== null;
        const toFree = offered && q.fee !== 0 && q.freeFrom !== null ? q.freeFrom - subtotal : null;
        return (
          <OptionCard
            key={q.id}
            name="shippingMethod"
            value={q.id}
            checked={value === q.id}
            disabled={!offered}
            onChange={() => onChange(q.id)}
            aside={
              offered ? (
                q.fee === 0 ? (
                  <span className="font-mono text-sm text-success">
                    Free
                    <span className="block text-xs text-muted line-through">
                      <span className="sr-only">instead of </span>
                      {formatPrice(q.regularFee ?? 0)}
                    </span>
                  </span>
                ) : (
                  <span className="font-mono text-sm">{formatPrice(q.fee ?? 0)}</span>
                )
              ) : null
            }
          >
            <span className="block text-sm font-medium">{q.label}</span>
            <span className="block text-xs text-ink-soft">
              {offered ? q.eta : 'Only available inside Dhaka'}
            </span>
            {toFree !== null && toFree > 0 && (
              <span className="mt-1 block text-xs text-bronze-dark">
                Add {formatPrice(toFree)} more for free delivery
              </span>
            )}
          </OptionCard>
        );
      })}
    </div>
  );
}
