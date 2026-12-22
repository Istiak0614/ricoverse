// client/src/pages/admin/AdminOrdersPage.tsx — every order; filters live in the URL
//   ?status=processing&search=RV-…&page=2   ·   ?refunds=1 opens the refunds-to-do panel
import { Link, useSearchParams } from 'react-router';
import { OrdersTableView } from '@/components/admin/OrdersTableView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminOrders, useRefundsToDo } from '@/hooks/useAdmin';
import { formatPrice } from '@/lib/formatPrice';
import type { OrderStatus } from '@/types/order';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function RefundsPanel() {
  const { data = [], isLoading } = useRefundsToDo();
  if (isLoading) return null;
  if (data.length === 0) return <Alert tone="success">No refunds waiting. Nice.</Alert>;
  return (
    <section aria-labelledby="refunds-title" className="border border-warning/40 bg-warning/5 p-5">
      <h2 id="refunds-title" className="eyebrow">
        Refunds to do ({data.length})
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        These orders were paid online and then cancelled. Refund them in the SSLCommerz merchant
        panel, then open the order and press “Record refund”.
      </p>
      <ul className="mt-4 divide-y divide-line text-sm">
        {data.map((r) => (
          <li key={r._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <Link
              to={`/admin/orders/${r.orderNumber}`}
              className="font-mono underline underline-offset-4"
            >
              {r.orderNumber}
            </Link>
            <span className="font-mono text-xs text-muted">
              {r.tranId}
              {r.bankTranId ? ` · bank ${r.bankTranId}` : ''}
            </span>
            <span className="font-mono">{formatPrice(r.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdminOrdersPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('status');
  const status = STATUSES.includes(raw as OrderStatus) ? (raw as OrderStatus) : undefined;
  const search = params.get('search') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const showRefunds = params.get('refunds') === '1';

  const { data, isLoading, error } = useAdminOrders({ page, status, search: search || undefined });

  /** Change some filters; any filter change goes back to page 1 */
  const update = (next: Record<string, string | undefined>) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(next)) {
        if (v) p.set(k, v);
        else p.delete(k);
      }
      if (!('page' in next)) p.delete('page');
      return p;
    });

  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <OrdersTableView
        orders={data?.rows ?? []}
        isLoading={isLoading}
        status={status}
        onStatusChange={(s) => update({ status: s, refunds: undefined })}
        search={search}
        onSearch={(s) => update({ search: s.trim() || undefined })}
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.total ?? 0}
        onPageChange={(p) => update({ page: p > 1 ? String(p) : undefined })}
        notice={showRefunds ? <RefundsPanel /> : undefined}
      />
    </>
  );
}
