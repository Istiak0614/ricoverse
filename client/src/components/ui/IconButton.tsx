// client/src/components/ui/IconButton.tsx
// Square icon button. `label` is required: screen readers announce it instead of the icon.
//   <IconButton label="Open cart" count={3}><ShoppingBag /></IconButton>
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  label: string;
  children: ReactNode;
  /** Shows a small counter bubble, e.g. items in the cart. Hidden when 0 or undefined. */
  count?: number;
}

export function IconButton({
  label,
  children,
  count,
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  const showCount = typeof count === 'number' && count > 0;

  return (
    <button
      type={type}
      aria-label={showCount ? `${label} (${count})` : label}
      title={label}
      className={cn(
        'relative inline-grid size-10 place-items-center text-ink transition-colors hover:bg-sand/50 disabled:opacity-40 [&_svg]:size-5 [&_svg]:stroke-[1.5]',
        className,
      )}
      {...props}
    >
      {children}
      {showCount && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-pill bg-ink px-1 font-mono text-[0.625rem] leading-none text-paper"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
