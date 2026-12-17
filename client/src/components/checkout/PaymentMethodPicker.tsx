// client/src/components/checkout/PaymentMethodPicker.tsx
import { Banknote, CreditCard } from 'lucide-react';
import type { PaymentMethod, PaymentMethodOption } from '@/types/order';
import { OptionCard } from './OptionCard';

interface PaymentMethodPickerProps {
  methods: PaymentMethodOption[];
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const icons = { cod: Banknote, sslcommerz: CreditCard };

export function PaymentMethodPicker({ methods, value, onChange }: PaymentMethodPickerProps) {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Payment method">
      {methods.map((m) => {
        const Icon = icons[m.id];
        return (
          <OptionCard
            key={m.id}
            name="paymentMethod"
            value={m.id}
            checked={value === m.id}
            disabled={!m.enabled}
            onChange={() => onChange(m.id)}
            aside={<Icon className="size-5 stroke-[1.5] text-ink-soft" aria-hidden="true" />}
          >
            <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
              {m.label}
              {!m.enabled && (
                <span className="bg-cream px-2 py-0.5 font-mono text-[0.625rem] tracking-[0.12em] text-ink-soft uppercase">
                  Coming soon
                </span>
              )}
            </span>
            <span className="block text-xs text-ink-soft">{m.description}</span>
          </OptionCard>
        );
      })}
    </div>
  );
}
