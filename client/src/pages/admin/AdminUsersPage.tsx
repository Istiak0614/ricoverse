// client/src/pages/admin/AdminUsersPage.tsx — customers with order counts and spend
import { useSearchParams } from 'react-router';
import { UsersTableView } from '@/components/admin/UsersTableView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminUsers } from '@/hooks/useAdmin';

export function AdminUsersPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const { data, isLoading, error } = useAdminUsers({ page, search: search || undefined });
  const go = (s: string, p = 1) => {
    const next = new URLSearchParams();
    if (s) next.set('search', s);
    if (p > 1) next.set('page', String(p));
    setParams(next);
  };
  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <UsersTableView
        users={data?.rows ?? []}
        isLoading={isLoading}
        search={search}
        onSearch={(s) => go(s.trim())}
        page={page}
        totalPages={data?.meta.totalPage ?? 1}
        total={data?.meta.total ?? 0}
        onPageChange={(p) => go(search, p)}
      />
    </>
  );
}
