// client/src/components/product/VariantPickers.tsx
// Colour swatches and size buttons. Both are radio groups (arrow keys move the choice).
// Sold-out sizes stay visible but are crossed out and can't be picked.
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ProductColor } from '@/types/product';

interface ColorPickerProps {
  colors: ProductColor[];
  value: string;
  onChange: (color: string) => void;
  /** Colours with no stock in any size */
  soldOutColors?: string[];
}

export function ColorPicker({ colors, value, onChange, soldOutColors = [] }: ColorPickerProps) {
  return (
    <fieldset>
      <legend className="text-sm">
        <span className="font-medium">Colour</span> — {value}
      </legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {colors.map((color) => {
          const soldOut = soldOutColors.includes(color.name);
          return (
            <label key={color.name} className="relative cursor-pointer" title={color.name}>
              <input
                type="radio"
                name="color"
                value={color.name}
                checked={value === color.name}
                onChange={() => onChange(color.name)}
                className="peer sr-only"
              />
              <span className="sr-only">
                {color.name}
                {soldOut && ' (sold out)'}
              </span>
              <span
                aria-hidden="true"
                className="block size-9 rounded-pill p-1 ring-1 ring-line transition peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze"
              >
                <span
                  className={cn(
                    'block size-full rounded-pill border border-ink/10',
                    soldOut && 'opacity-40',
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface SizePickerProps {
  sizes: string[];
  value: string | null;
  onChange: (size: string) => void;
  /** Stock per size for the selected colour */
  stockBySize: Record<string, number>;
  onOpenSizeGuide?: () => void;
  error?: string;
}

export function SizePicker({
  sizes,
  value,
  onChange,
  stockBySize,
  onOpenSizeGuide,
  error,
}: SizePickerProps) {
  return (
    <fieldset aria-describedby={error ? 'size-error' : undefined}>
      <div className="flex items-center justify-between">
        <legend className="text-sm font-medium">Size</legend>
        {onOpenSizeGuide && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="text-xs text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            Size guide →
          </button>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {sizes.map((size) => {
          const soldOut = (stockBySize[size] ?? 0) === 0;
          return (
            <label key={size} className={cn(soldOut ? 'cursor-not-allowed' : 'cursor-pointer')}>
              <input
                type="radio"
                name="size"
                value={size}
                checked={value === size}
                disabled={soldOut}
                onChange={() => onChange(size)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'grid h-11 min-w-12 place-items-center border px-3 font-mono text-xs transition-colors',
                  'peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze',
                  soldOut
                    ? 'border-line text-muted line-through decoration-muted'
                    : 'border-line hover:border-ink',
                )}
              >
                {size}
                {soldOut && <span className="sr-only"> (sold out)</span>}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id="size-error" role="alert" className="mt-2 text-xs text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  max: number;
  /** "sm" for cart lines */
  size?: 'md' | 'sm';
  disabled?: boolean;
  /** Names the product for screen readers, e.g. "Linen Shirt, M" */
  itemLabel?: string;
}

export function QuantityStepper({
  value,
  onChange,
  max,
  size = 'md',
  disabled,
  itemLabel,
}: QuantityStepperProps) {
  const small = size === 'sm';
  const button = cn(
    'grid place-items-center transition-colors hover:bg-sand/50 disabled:opacity-30 disabled:hover:bg-transparent',
    small ? 'size-10' : 'size-12',
  );
  const suffix = itemLabel ? ` of ${itemLabel}` : '';
  return (
    <div
      className={cn('flex items-center border border-line', small ? 'h-10' : 'h-12')}
      role="group"
      aria-label={`Quantity${suffix}`}
    >
      <button
        type="button"
        className={button}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= 1}
        aria-label={`Decrease quantity${suffix}`}
      >
        <Minus className={small ? 'size-3.5' : 'size-4'} />
      </button>
      <output
        className={cn('text-center font-mono text-sm', small ? 'w-6' : 'w-8')}
        aria-live="polite"
      >
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`Increase quantity${suffix}`}
      >
        <Plus className={small ? 'size-3.5' : 'size-4'} />
      </button>
    </div>
  );
}
