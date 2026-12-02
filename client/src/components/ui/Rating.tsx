// client/src/components/ui/Rating.tsx
// Read-only stars: <Rating value={4.6} count={84} />
import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface RatingProps {
  value: number;
  count?: number;
  className?: string;
}

export function Rating({ value, count, className }: RatingProps) {
  const rounded = Math.round(value * 2) / 2; // nearest half star
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className="relative">
            <Star className="size-4 stroke-[1.25] text-taupe" aria-hidden="true" />
            {rounded >= star - 0.5 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: rounded >= star ? '100%' : '50%' }}
              >
                <Star className="size-4 fill-bronze stroke-[1.25] text-bronze" aria-hidden="true" />
              </span>
            )}
          </span>
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-muted">
          {value.toFixed(1)} ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
}
