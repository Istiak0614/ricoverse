// client/src/components/checkout/CouponField.tsx
// "Have a promo code?" — type, Apply; once applied it shows the code, saving and Remove.
import { Tag, X } from 'lucide-react';
import { useId, useState } from 'react';
import { formatPrice } from '@/lib/formatPrice';
import type { AppliedCoupon } from '@/types/coupon';

interface CouponFieldProps {
  applied: AppliedCoupon | null;
  onApply: (code: string) => void;
  onRemove: () => void;
  isApplying?: boolean;
  error?: string | null;
}

export function CouponField({ applied, onApply, onRemove, isApplying, error }: CouponFieldProps) {
  const id = useId();
  const [code, setCode] = useState('');
  const [open, setOpen] = useState(false);

  if (applied) {
    return (
      <div className="flex items-start justify-between gap-3 border border-success/40 bg-paper px-4 py-3 text-sm">
        <p className="flex items-start gap-2">
          <Tag className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
          <span>
            <span className="font-mono font-medium">{applied.code}</span> applied — you save{' '}
            <span className="font-mono">{formatPrice(applied.discount)}</span>
            <span className="block text-xs text-muted">{applied.description}</span>
          </span>
        </p>
        <button
          type="button"
          onClick={onRemove}
          className="grid size-7 shrink-0 place-items-center hover:text-error"
          aria-label={`Remove code ${applied.code}`}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm underline underline-offset-4 hover:text-bronze"
      >
        Have a promo code?
      </button>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-mono text-eyebrow text-ink-soft uppercase">
        Promo code
      </label>
      {/* Not a <form>: it sits inside the checkout form */}
      <div className="flex">
        <input
          id={id}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (code.trim()) onApply(code.trim());
            }
          }}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={30}
          placeholder="e.g. WELCOME10"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 border border-r-0 border-line bg-paper px-3 font-mono text-sm uppercase focus:border-ink focus:outline-none"
        />
        <button
          type="button"
          onClick={() => code.trim() && onApply(code.trim())}
          disabled={!code.trim() || isApplying}
          className="h-11 shrink-0 bg-ink px-5 font-mono text-xs tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark disabled:opacity-50"
        >
          {isApplying ? 'Checking' : 'Apply'}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
