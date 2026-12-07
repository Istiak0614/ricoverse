// client/src/components/shop/PriceRangeSlider.tsx
// Two-handle price slider built from two native range inputs (keyboard and screen-reader friendly).
// It only reports a change when the user lets go (or stops pressing arrow keys), so the shop
// doesn't reload on every pixel of dragging.
import { useState } from 'react';
import { formatPrice } from '@/lib/formatPrice';

interface PriceRangeSliderProps {
  /** Cheapest and dearest product available */
  min: number;
  max: number;
  /** Currently applied range (undefined = no limit on that side) */
  value: { min?: number; max?: number };
  onCommit: (range: { min?: number; max?: number }) => void;
  step?: number;
}

export function PriceRangeSlider({ min, max, value, onCommit, step = 100 }: PriceRangeSliderProps) {
  const floor = Math.floor(min / step) * step;
  const ceil = Math.ceil(max / step) * step;
  const applied: [number, number] = [value.min ?? floor, value.max ?? ceil];

  // While dragging we show the handle positions; between drags we show the applied range.
  // Comparing with the applied range means outside changes (e.g. "Clear all") are picked up.
  const [draft, setDraft] = useState<{ base: [number, number]; range: [number, number] } | null>(
    null,
  );
  const [low, high] =
    draft && draft.base[0] === applied[0] && draft.base[1] === applied[1] ? draft.range : applied;

  const update = (next: [number, number]) => setDraft({ base: applied, range: next });

  const commit = () => {
    if (low === applied[0] && high === applied[1]) return;
    // The ends of the slider mean "no limit", so they're left out of the URL
    onCommit({ min: low <= floor ? undefined : low, max: high >= ceil ? undefined : high });
  };

  if (ceil - floor < step) return null; // all products cost the same: nothing to filter

  const percent = (v: number) => ((v - floor) / (ceil - floor)) * 100;
  const thumb =
    'pointer-events-none absolute inset-0 h-6 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-paper [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-paper focus-visible:outline-none [&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-bronze';

  const releaseEvents = {
    onPointerUp: commit,
    onKeyUp: commit,
    onTouchEnd: commit,
    onBlur: commit,
  };

  return (
    <div>
      <div className="relative h-6">
        <div className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-line" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          aria-valuetext={formatPrice(low)}
          min={floor}
          max={ceil}
          step={step}
          value={low}
          onChange={(e) => update([Math.min(Number(e.target.value), high - step), high])}
          className={thumb}
          {...releaseEvents}
        />
        <input
          type="range"
          aria-label="Maximum price"
          aria-valuetext={formatPrice(high)}
          min={floor}
          max={ceil}
          step={step}
          value={high}
          onChange={(e) => update([low, Math.max(Number(e.target.value), low + step)])}
          className={thumb}
          {...releaseEvents}
        />
      </div>
      <p className="mt-2 flex justify-between font-mono text-xs text-ink-soft" aria-hidden="true">
        <span>{formatPrice(low)}</span>
        <span>{formatPrice(high)}</span>
      </p>
    </div>
  );
}
