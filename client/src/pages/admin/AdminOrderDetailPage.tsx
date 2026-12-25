// client/src/pages/admin/AdminOrderDetailPage.tsx — one order: move it along, cash, refunds, cancel
import { FileText, Package } from 'lucide-react';
import { Link, useParams } from 'react-router';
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
  const docLink =
    'inline-flex h-10 items-center gap-2 border border-ink bg-paper px-4 text-sm hover:bg-ink hover:text-paper';
  return (
    <>
      {/* Print documents (CR-3) — open in a new tab, the print dialog opens by itself */}
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Link
          to={`/admin/orders/${data.orderNumber}/invoice?print=1`}
          target="_blank"
          className={docLink}
        >
          <FileText className="size-4" aria-hidden="true" /> Print invoice
        </Link>
        <Link
          to={`/admin/orders/${data.orderNumber}/invoice?kind=slip&print=1`}
          target="_blank"
          className={docLink}
        >
          <Package className="size-4" aria-hidden="true" /> Packing slip
        </Link>
      </div>
      <AdminOrderView
        order={data}
        onStatus={(to, note) => status.mutateAsync({ to, note })}
        onPayment={(to, note) => payment.mutateAsync({ to, note })}
        isSaving={status.isPending || payment.isPending}
        error={failed ? getErrorMessage(failed) : null}
      />
    </>
  );
}
