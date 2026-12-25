// client/src/hooks/useRecentlyViewed.ts — "Recently viewed" products (CR-3)
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { productApi } from '@/api/product.api';
import { addRecentlyViewed, clearRecentlyViewed, getRecentlyViewed } from '@/lib/recentlyViewed';

/**
 * Remembers `currentSlug` and returns the OTHER recently viewed products, newest first, with
 * fresh prices and stock. Products that were deleted or hidden since simply drop out.
 */
export const useRecentlyViewed = (currentSlug: string | undefined) => {
  // Read once per product page; the current product is saved after we've read the old list
  const [slugs, setSlugs] = useState(() => getRecentlyViewed().filter((s) => s !== currentSlug));
  useEffect(() => {
    if (currentSlug) addRecentlyViewed(currentSlug);
  }, [currentSlug]);

  const shown = slugs.slice(0, 8);
  const query = useQuery({
    queryKey: ['products', 'recently-viewed', shown],
    queryFn: () => productApi.list({ slugs: shown.join(','), limit: shown.length }),
    enabled: shown.length > 0,
    staleTime: 60_000,
  });
  const order = new Map(shown.map((s, i) => [s, i]));
  const products = [...(query.data?.products ?? [])].sort(
    (a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99),
  );

  return {
    products,
    isLoading: shown.length > 0 && query.isPending,
    clear: () => {
      clearRecentlyViewed();
      if (currentSlug) addRecentlyViewed(currentSlug);
      setSlugs([]);
    },
  };
};
