// client/src/components/checkout/OptionCard.tsx
// A big radio button used for addresses, delivery and payment methods.
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface OptionCardProps extends Omit<ComponentProps<'input'>, 'type' | 'children'> {
  children: ReactNode;
  /** Right-hand side, e.g. a price */
  aside?: ReactNode;
  checked: boolean;
}

export function OptionCard({
  children,
  aside,
  checked,
  disabled,
  className,
  ...input
}: OptionCardProps) {
  return (
    <label
      className={cn(
        'relative flex gap-4 border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2 sm:p-5',
        checked ? 'border-ink bg-paper' : 'border-line bg-paper/60',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-ink',
        className,
      )}
    >
      <input type="radio" className="sr-only" checked={checked} disabled={disabled} {...input} />
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-pill border transition-colors',
          checked ? 'border-ink bg-ink text-paper' : 'border-taupe',
        )}
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {aside && <span className="shrink-0 text-right">{aside}</span>}
    </label>
  );
}
