// client/src/components/admin/StatCard.tsx
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  hint?: ReactNode;
  to?: string;
}

export function StatCard({ label, value, icon: Icon, hint, to }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="eyebrow">{label}</p>
        <Icon className="size-4 text-muted" aria-hidden="true" />
      </div>
      <p className="mt-3 font-display text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  return to ? (
    <Link
      to={to}
      className="block border border-line bg-paper p-5 transition-colors hover:border-ink"
    >
      {body}
    </Link>
  ) : (
    <div className="border border-line bg-paper p-5">{body}</div>
  );
}
