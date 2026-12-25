// client/src/lib/filterOptions.ts
// When filters narrow the results to nothing, the API returns no options for some groups,
// and the shopper could no longer untick what they picked. This keeps every SELECTED value
// in the options (with count 0) so it can always be removed where it was added.
import type { SelectedFilters } from '@/components/shop/FilterPanel';
import type { FilterOptions } from '@/types/product';

export const withSelectedOptions = (
  options: FilterOptions | undefined,
  selected: SelectedFilters,
): FilterOptions | undefined => {
  if (!options) return options;

  const missing = <T>(list: T[], values: string[], key: (item: T) => string) =>
    values.filter((v) => !list.some((item) => key(item).toLowerCase() === v.toLowerCase()));

  return {
    ...options,
    categories: [
      ...options.categories,
      ...missing(options.categories, selected.categories, (c) => c.slug).map((slug) => ({
        _id: slug,
        name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
        slug,
        count: 0,
      })),
    ],
    sizes: [
      ...options.sizes,
      ...missing(options.sizes, selected.sizes, (s) => s.value).map((value) => ({
        value,
        count: 0,
      })),
    ],
    colors: [
      ...options.colors,
      ...missing(options.colors, selected.colors, (c) => c.name).map((name) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        hex: '#d4bfa6',
        count: 0,
      })),
    ],
  };
};

/** Kids' sizes are ages ("4-5Y"), trouser waists are numbers ("32"), the rest are letters */
const sizeGroupOf = (value: string) =>
  /^\d+-\d+Y$/i.test(value) ? 'Kids (age)' : /^\d+$/.test(value) ? 'Waist' : 'Women & Men';
const GROUP_ORDER = ['Women & Men', 'Waist', 'Kids (age)'];

/** Size buttons in groups, so XS–XXL, 28–36 and 2-3Y–10-11Y don't run together (CR-3) */
export const groupSizes = <T extends { value: string }>(sizes: T[]) => {
  const groups = new Map<string, T[]>();
  for (const size of sizes) {
    const label = sizeGroupOf(size.value);
    groups.set(label, [...(groups.get(label) ?? []), size]);
  }
  return GROUP_ORDER.filter((label) => groups.has(label)).map((label) => ({
    label,
    sizes: groups.get(label)!,
  }));
};
