// client/src/components/ui/Alert.tsx
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface AlertProps {
  /** warning = something needs attention but nothing failed (e.g. stock changed) */
  tone?: 'error' | 'success' | 'warning';
  children: ReactNode;
  className?: string;
}

export function Alert({ tone = 'error', children, className }: AlertProps) {
  const Icon = { error: CircleAlert, success: CircleCheck, warning: TriangleAlert }[tone];
  return (
    <div
      role={tone === 'success' ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-3 border px-4 py-3 text-sm',
        {
          error: 'border-error/30 bg-blush text-error',
          success: 'border-success/30 bg-cream text-success',
          // warning text uses bronze-dark: the warning colour itself is too light for text
          warning: 'border-warning/40 bg-cream text-bronze-dark',
        }[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
