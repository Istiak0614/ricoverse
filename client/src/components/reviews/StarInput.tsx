// client/src/components/reviews/StarInput.tsx
// Pick 1–5 stars. Real radio buttons, so arrow keys and screen readers work.
import { Star } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  error?: string;
}

export function StarInput({ value, onChange, error }: StarInputProps) {
  const name = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset>
      <legend className="mb-2 font-mono text-eyebrow text-ink-soft uppercase">Your rating</legend>
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="cursor-pointer p-0.5 has-[:focus-visible]:rounded-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink"
              onMouseEnter={() => setHover(n)}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="sr-only"
                aria-label={`${n} ${n === 1 ? 'star' : 'stars'} — ${LABELS[n]}`}
              />
              <Star
                aria-hidden="true"
                className={cn(
                  'size-7 stroke-[1.25] transition-colors',
                  n <= shown ? 'fill-bronze text-bronze' : 'text-taupe',
                )}
              />
            </label>
          ))}
        </div>
        <span className="text-sm text-ink-soft" aria-hidden="true">
          {LABELS[shown]}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
