// client/src/components/shop/ShopToolbar.tsx
// Result count + sort, and on phones/tablets a "Filters" button that opens the filter drawer.
import { SlidersHorizontal } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { SORT_OPTIONS } from '@/lib/product';
import type { ProductSort } from '@/types/product';

interface ShopToolbarProps {
  total?: number;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
  /** Shows the Filters button (below the lg breakpoint) */
  onOpenFilters?: () => void;
  activeFilterCount?: number;
}

export function ShopToolbar({
  total,
  sort,
  onSortChange,
  onOpenFilters,
  activeFilterCount = 0,
}: ShopToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-y border-line py-3">
      <div className="flex items-center gap-4">
        {onOpenFilters && (
          <button
            type="button"
            onClick={onOpenFilters}
            className="inline-flex h-10 items-center gap-2 border border-line px-3 text-sm transition-colors hover:border-ink lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
            {activeFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-pill bg-ink px-1 font-mono text-[0.625rem] text-paper">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}
        <p className="text-sm text-ink-soft" aria-live="polite">
          {total === undefined ? ' ' : `${total} ${total === 1 ? 'piece' : 'pieces'}`}
        </p>
      </div>
      <div className="w-44 sm:w-52">
        <Select
          label="Sort by"
          hideLabel
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ProductSort)}
          options={SORT_OPTIONS}
          className="h-10"
        />
      </div>
    </div>
  );
}
