// client/src/pages/admin/AdminInvoicePage.tsx — /admin/orders/:orderNumber/invoice[?kind=slip] (CR-3)
// A plain page for printing: no admin menu. The print dialog opens by itself once it's loaded.
import { Printer } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { InvoiceView, type InvoiceKind } from '@/components/admin/InvoiceView';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAdminOrder } from '@/hooks/useAdmin';

export function AdminInvoicePage() {
  const { orderNumber = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const kind: InvoiceKind = params.get('kind') === 'slip' ? 'slip' : 'invoice';
  const { data, isLoading, error } = useAdminOrder(orderNumber);

  useEffect(() => {
    if (!data || params.get('print') !== '1') return;
    // Let the logo and fonts paint first
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [data, params]);

  return (
    <div className="min-h-dvh bg-cream py-6 print:bg-white print:py-0">
      <title>{`${kind === 'slip' ? 'Packing slip' : 'Invoice'} ${orderNumber} — RICOVERSE`}</title>
      <div className="no-print container-site mb-6 flex flex-wrap items-center gap-3">
        <Link
          to={`/admin/orders/${orderNumber}`}
          className="text-sm underline underline-offset-4 hover:text-bronze"
        >
          ← Back to order
        </Link>
        <div className="ml-auto flex gap-2" role="group" aria-label="Document">
          {(['invoice', 'slip'] as const).map((k) => (
            <Button
              key={k}

              variant={kind === k ? 'primary' : 'outline'}
              aria-pressed={kind === k}
              onClick={() => setParams(k === 'slip' ? { kind: 'slip' } : {}, { replace: true })}
            >
              {k === 'slip' ? 'Packing slip' : 'Invoice'}
            </Button>
          ))}
          <Button onClick={() => window.print()} disabled={!data}>
            <Printer className="size-4" aria-hidden="true" /> Print / Save PDF
          </Button>
        </div>
      </div>
      {isLoading && <Skeleton className="mx-auto h-[40rem] max-w-[48rem]" />}
      {error && (
        <div className="container-site">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}
      {data && <InvoiceView order={data} kind={kind} />}
    </div>
  );
}
