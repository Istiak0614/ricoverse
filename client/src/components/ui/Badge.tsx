// client/src/components/ui/Badge.tsx
// Small label: <Badge>New</Badge>, <Badge tone="sale">-20%</Badge>
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const tones = {
  ink: 'bg-ink text-paper',
  neutral: 'bg-paper text-ink border border-line',
  bronze: 'bg-bronze text-paper',
  sale: 'bg-error text-paper',
  success: 'bg-success text-paper',
  cream: 'bg-cream text-ink-soft',
} as const;

interface BadgeProps {
  tone?: keyof typeof tones;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'ink', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 font-mono text-[0.625rem] leading-4 tracking-[0.12em] uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
