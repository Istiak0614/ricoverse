// client/src/pages/admin/AdminDashboardPage.tsx — live numbers (GET /admin/stats)
import { useState } from 'react';
import { DashboardView } from '@/components/admin/DashboardView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminStats } from '@/hooks/useAdmin';

export function AdminDashboardPage() {
  const [days, setDays] = useState(30);
  const { data, isLoading, error } = useAdminStats(days);
  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <DashboardView stats={data} isLoading={isLoading} days={days} onDaysChange={setDays} />
    </>
  );
}
