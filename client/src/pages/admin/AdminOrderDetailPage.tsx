// client/src/pages/admin/AdminOrderDetailPage.tsx — one order: move it along, cash, refunds, cancel
import { useParams } from 'react-router';
import { AdminOrderView } from '@/components/admin/AdminOrderView';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { getErrorMessage, getErrorStatus } from '@/api/axios';
import { useAdminOrder, useAdminOrderActions } from '@/hooks/useAdmin';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AdminOrderDetailPage() {
  const { orderNumber = '' } = useParams();
  const { data, isLoading, error } = useAdminOrder(orderNumber);
  const { status, payment } = useAdminOrderActions(orderNumber);

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (getErrorStatus(error) === 404) return <NotFoundPage />;
  if (error || !data) return <Alert>{getErrorMessage(error)}</Alert>;

  const failed = status.error ?? payment.error;
  return (
    <AdminOrderView
      order={data}
      onStatus={(to, note) => status.mutateAsync({ to, note })}
      onPayment={(to, note) => payment.mutateAsync({ to, note })}
      isSaving={status.isPending || payment.isPending}
      error={failed ? getErrorMessage(failed) : null}
    />
  );
}
