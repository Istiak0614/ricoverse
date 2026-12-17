// client/src/components/checkout/AddressCard.tsx
import { formatPhone } from '@/lib/user';
import type { AddressInput } from '@/types/address';

interface AddressCardProps {
  address: Omit<AddressInput, 'isDefault'>;
  isDefault?: boolean;
}

/** Name, phone and address lines — no border, so it fits in cards, summaries and orders */
export function AddressText({ address, isDefault }: AddressCardProps) {
  return (
    <div className="text-sm leading-relaxed">
      <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
        {address.fullName}
        <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted uppercase">
          {address.label}
          {isDefault && ' · Default'}
        </span>
      </p>
      <p className="text-ink-soft">{address.addressLine}</p>
      <p className="text-ink-soft">
        {address.area}, {address.district}
      </p>
      <p className="mt-1 font-mono text-xs text-ink-soft">{formatPhone(address.phone)}</p>
    </div>
  );
}
