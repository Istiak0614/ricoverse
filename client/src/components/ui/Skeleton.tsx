// client/src/components/ui/Skeleton.tsx
// Grey shimmer box while data loads: <Skeleton className="aspect-[3/4] w-full" />
import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('bg-sand/60 animate-pulse', className)} />;
}
