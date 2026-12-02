// client/src/components/shop/ShopToolbar.tsx
// Result count + sort. The filter sidebar is added in WEB-5 (Search, Filter & Sort).
import { Select } from '@/components/ui/Select';
import { SORT_OPTIONS } from '@/lib/product';
import type { ProductSort } from '@/types/product';

interface ShopToolbarProps {
  total?: number;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
}

export function ShopToolbar({ total, sort, onSortChange }: ShopToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-y border-line py-3">
      <p className="text-sm text-ink-soft" aria-live="polite">
        {total === undefined ? ' ' : `${total} ${total === 1 ? 'piece' : 'pieces'}`}
      </p>
      <div className="w-52">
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
