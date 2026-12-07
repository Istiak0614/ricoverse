// client/src/components/shop/FilterPanel.tsx
// The shop's filter controls. Desktop shows it as a sidebar; phones get it inside a drawer.
// Everything comes in as props, so it runs on mock data (Frontend) or the API (Integration).
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import type { FilterOptions } from '@/types/product';
import { PriceRangeSlider } from './PriceRangeSlider';

export interface SelectedFilters {
  categories: string[]; // slugs
  sizes: string[];
  colors: string[];
  minPrice?: number;
  maxPrice?: number;
  sale: boolean;
  inStock: boolean;
}

export type ListFilter = 'categories' | 'sizes' | 'colors';
export type FlagFilter = 'sale' | 'inStock';

export interface FilterPanelProps {
  options?: FilterOptions;
  isLoading?: boolean;
  selected: SelectedFilters;
  onToggle: (group: ListFilter, value: string) => void;
  onToggleFlag: (flag: FlagFilter) => void;
  onPriceChange: (range: { min?: number; max?: number }) => void;
  /** Hide the category group, e.g. on a page that is already one category */
  hideCategories?: boolean;
}

const countLabel = (count: number) => (
  <span className="ml-auto font-mono text-xs text-muted">{count}</span>
);

function CheckRow({
  checked,
  onChange,
  label,
  extra,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  extra?: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-ink-soft hover:text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="grid size-4 shrink-0 place-items-center border border-taupe peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze"
      >
        {checked && <Check className="size-3 text-paper" strokeWidth={3} />}
      </span>
      <span className={cn(checked && 'font-medium text-ink')}>{label}</span>
      {extra}
    </label>
  );
}

export function FilterPanel({
  options,
  isLoading,
  selected,
  onToggle,
  onToggleFlag,
  onPriceChange,
  hideCategories,
}: FilterPanelProps) {
  if (isLoading && !options) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading filters">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    );
  }
  if (!options) return null;

  return (
    <Accordion className="border-t-0">
      {!hideCategories && options.categories.length > 0 && (
        <AccordionItem title="Category" defaultOpen>
          <fieldset>
            <legend className="sr-only">Category</legend>
            {options.categories.map((category) => (
              <CheckRow
                key={category.slug}
                label={category.name}
                checked={selected.categories.includes(category.slug)}
                onChange={() => onToggle('categories', category.slug)}
                extra={countLabel(category.count)}
              />
            ))}
          </fieldset>
        </AccordionItem>
      )}

      {options.sizes.length > 0 && (
        <AccordionItem title="Size" defaultOpen>
          <ul className="flex flex-wrap gap-2" aria-label="Size">
            {options.sizes.map((size) => {
              const active = selected.sizes.includes(size.value);
              return (
                <li key={size.value}>
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={`Size ${size.value}, ${size.count} products`}
                    onClick={() => onToggle('sizes', size.value)}
                    className={cn(
                      'h-9 min-w-11 border px-2.5 font-mono text-xs transition-colors',
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-line text-ink hover:border-ink',
                    )}
                  >
                    {size.value}
                  </button>
                </li>
              );
            })}
          </ul>
        </AccordionItem>
      )}

      {options.colors.length > 0 && (
        <AccordionItem title="Colour" defaultOpen>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1" aria-label="Colour">
            {options.colors.map((color) => {
              const active = selected.colors.some(
                (c) => c.toLowerCase() === color.name.toLowerCase(),
              );
              return (
                <li key={color.name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggle('colors', color.name)}
                    className={cn(
                      'flex w-full items-center gap-2 py-1.5 text-left text-sm transition-colors',
                      active ? 'font-medium text-ink' : 'text-ink-soft hover:text-ink',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-5 shrink-0 rounded-pill border border-ink/15',
                        active && 'ring-2 ring-ink ring-offset-2',
                      )}
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="truncate">{color.name}</span>
                    <span className="sr-only">, {color.count} products</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </AccordionItem>
      )}

      {options.price.max > 0 && (
        <AccordionItem title="Price" defaultOpen>
          <div className="px-1 pt-1">
            <PriceRangeSlider
              min={options.price.min}
              max={options.price.max}
              value={{ min: selected.minPrice, max: selected.maxPrice }}
              onCommit={onPriceChange}
            />
          </div>
        </AccordionItem>
      )}

      <AccordionItem title="Availability" defaultOpen>
        <CheckRow
          label="In stock only"
          checked={selected.inStock}
          onChange={() => onToggleFlag('inStock')}
        />
        <CheckRow label="On sale" checked={selected.sale} onChange={() => onToggleFlag('sale')} />
      </AccordionItem>
    </Accordion>
  );
}
