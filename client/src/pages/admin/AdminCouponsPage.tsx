// client/src/pages/admin/AdminCouponsPage.tsx
import { useState } from 'react';
import { CouponsView } from '@/components/admin/CouponsView';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { getErrorMessage } from '@/api/axios';
import { useAdminCoupons, useCouponActions } from '@/hooks/useAdmin';
import type { AdminCoupon } from '@/types/admin';

export function AdminCouponsPage() {
  const { data = [], isLoading, error } = useAdminCoupons();
  const { save, remove } = useCouponActions();
  const [deleting, setDeleting] = useState<AdminCoupon | null>(null);
  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <CouponsView
        coupons={data}
        isLoading={isLoading}
        isSaving={save.isPending}
        onSave={(input, id) => save.mutateAsync({ id, input })}
        onDelete={setDeleting}
      />
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Remove ${deleting?.code ?? 'coupon'}?`}
        description="Customers can't use it any more. Orders that already used it keep their discount."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button
              isLoading={remove.isPending}
              onClick={() =>
                deleting && remove.mutate(deleting._id, { onSuccess: () => setDeleting(null) })
              }
            >
              Remove coupon
            </Button>
          </>
        }
      >
        {null}
      </Modal>
    </>
  );
}
