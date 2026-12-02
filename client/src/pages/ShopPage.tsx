// client/src/pages/ShopPage.tsx
// FRONTEND VERSION: sorts and pages the mock catalogue in memory.
// Integration replaces this with useShopParams() + useProducts() — ShopView stays the same.
import { useMemo, useState } from 'react';
import { ShopView } from '@/components/shop/ShopView';
import { mockProducts } from '@/mocks/products';
import type { ProductSort } from '@/types/product';

const PAGE_SIZE = 8;

export function ShopPage() {
  const [sort, setSort] = useState<ProductSort>('newest');
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const list = [...mockProducts];
    if (sort === 'price_asc') list.sort((a, b) => a.finalPrice - b.finalPrice);
    if (sort === 'price_desc') list.sort((a, b) => b.finalPrice - a.finalPrice);
    if (sort === 'rating') list.sort((a, b) => b.ratingAvg - a.ratingAvg);
    if (sort === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list;
  }, [sort]);

  const meta = {
    page,
    limit: PAGE_SIZE,
    total: sorted.length,
    totalPage: Math.ceil(sorted.length / PAGE_SIZE),
  };

  return (
    <ShopView
      title="All pieces"
      description="Considered clothing and accessories, made to be kept."
      products={sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
      meta={meta}
      sort={sort}
      onSortChange={(next) => {
        setSort(next);
        setPage(1);
      }}
      onPageChange={setPage}
    />
  );
}
