// client/src/pages/admin/AdminReviewsPage.tsx — hide/show reviews (product rating updates itself)
import { useSearchParams } from 'react-router';
import { ReviewsModerationView } from '@/components/admin/ReviewsModerationView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminReviews, useSetReviewHidden } from '@/hooks/useAdmin';

type Filter = 'all' | 'visible' | 'hidden';

export function AdminReviewsPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('show');
  const filter: Filter = raw === 'visible' || raw === 'hidden' ? raw : 'all';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const { data, isLoading, error } = useAdminReviews({
    page,
    hidden: filter === 'all' ? undefined : filter === 'hidden',
  });
  const toggle = useSetReviewHidden();
  const go = (f: Filter, p = 1) => {
    const next = new URLSearchParams();
    if (f !== 'all') next.set('show', f);
    if (p > 1) next.set('page', String(p));
    setParams(next);
  };
  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <ReviewsModerationView
        reviews={data?.rows ?? []}
        isLoading={isLoading}
        filter={filter}
        onFilterChange={(f) => go(f)}
        onToggle={(r) => toggle.mutate({ id: r._id, isHidden: !r.isHidden })}
        busyId={toggle.isPending ? (toggle.variables?.id ?? null) : null}
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        onPageChange={(p) => go(filter, p)}
      />
    </>
  );
}
