// client/src/components/shop/ActiveFilters.tsx
// Removable chips for every applied filter, plus "Clear all".
import { X } from 'lucide-react';
import { formatPrice } from '@/lib/formatPrice';
import type { FilterOptions } from '@/types/product';
import type { FlagFilter, ListFilter, SelectedFilters } from './FilterPanel';

interface ActiveFiltersProps {
  selected: SelectedFilters;
  options?: FilterOptions;
  onRemove: (group: ListFilter, value: string) => void;
  onRemoveFlag: (flag: FlagFilter) => void;
  onRemovePrice: () => void;
  onClearAll: () => void;
}

export function ActiveFilters({
  selected,
  options,
  onRemove,
  onRemoveFlag,
  onRemovePrice,
  onClearAll,
}: ActiveFiltersProps) {
  const categoryName = (slug: string) =>
    options?.categories.find((c) => c.slug === slug)?.name ?? slug;

  const chips: { key: string; label: string; onRemove: () => void }[] = [
    ...selected.categories.map((slug) => ({
      key: `c-${slug}`,
      label: categoryName(slug),
      onRemove: () => onRemove('categories', slug),
    })),
    ...selected.sizes.map((size) => ({
      key: `s-${size}`,
      label: `Size ${size}`,
      onRemove: () => onRemove('sizes', size),
    })),
    ...selected.colors.map((color) => ({
      key: `col-${color}`,
      label: color.charAt(0).toUpperCase() + color.slice(1),
      onRemove: () => onRemove('colors', color),
    })),
  ];

  if (selected.minPrice !== undefined || selected.maxPrice !== undefined) {
    const label =
      selected.minPrice !== undefined && selected.maxPrice !== undefined
        ? `${formatPrice(selected.minPrice)} – ${formatPrice(selected.maxPrice)}`
        : selected.minPrice !== undefined
          ? `From ${formatPrice(selected.minPrice)}`
          : `Up to ${formatPrice(selected.maxPrice ?? 0)}`;
    chips.push({ key: 'price', label, onRemove: onRemovePrice });
  }
  if (selected.inStock) {
    chips.push({ key: 'stock', label: 'In stock', onRemove: () => onRemoveFlag('inStock') });
  }
  if (selected.sale)
    chips.push({ key: 'sale', label: 'On sale', onRemove: () => onRemoveFlag('sale') });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters" role="group">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex items-center gap-1.5 border border-line bg-cream px-2.5 py-1 text-xs text-ink transition-colors hover:border-ink"
        >
          {chip.label}
          <X className="size-3" aria-hidden="true" />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="px-1 text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
