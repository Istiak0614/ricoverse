// client/src/pages/account/OrdersPage.tsx
// /account/orders?page=2
import { useSearchParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { OrdersListView } from '@/components/orders/OrdersListView';
import { Alert } from '@/components/ui/Alert';
import { useMyOrders } from '@/hooks/useOrders';

export function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const orders = useMyOrders(page);

  if (orders.isError) return <Alert>{getErrorMessage(orders.error)}</Alert>;

  return (
    <OrdersListView
      orders={orders.data?.orders ?? []}
      isLoading={orders.isPending}
      page={page}
      totalPages={orders.data?.meta.totalPage ?? 1}
      onPageChange={(next) => {
        setParams(next === 1 ? {} : { page: String(next) });
        window.scrollTo({ top: 0 });
      }}
    />
  );
}
