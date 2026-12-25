// client/src/components/admin/DeleteProductDialog.tsx
// Confirm box for Delete (CR-3). It first asks the server how many orders contain the product,
// then says plainly what will happen: deleted for good, or archived because orders need it.
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import type { AdminProductRow, DeleteCheck } from '@/types/admin';

interface DeleteProductDialogProps {
  product: Pick<AdminProductRow, '_id' | 'title'> | null;
  check?: DeleteCheck;
  isChecking?: boolean;
  isDeleting?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteProductDialog({
  product,
  check,
  isChecking,
  isDeleting,
  onConfirm,
  onClose,
}: DeleteProductDialogProps) {
  const archive = check?.willArchive;
  return (
    <Modal
      open={product !== null}
      onClose={onClose}
      size="sm"
      title={`Delete ${product?.title ?? 'product'}?`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep it
          </Button>
          <Button onClick={onConfirm} disabled={isChecking || !check} isLoading={isDeleting}>
            {archive ? 'Archive product' : 'Delete for good'}
          </Button>
        </>
      }
    >
      {isChecking || !check ? (
        <div className="space-y-2" aria-busy="true" aria-label="Checking orders">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : archive ? (
        <div className="space-y-3 text-sm text-ink-soft">
          <p>
            It is in{' '}
            <strong className="text-ink">
              {check.orderCount} {check.orderCount === 1 ? 'order' : 'orders'}
            </strong>
            , so it can't be deleted completely — those orders and your reports still need it.
          </p>
          <p>
            It will be <strong className="text-ink">archived</strong> instead: removed from the shop
            and from your product list, but kept for order history. You can restore it from Products
            → Archived.
          </p>
        </div>
      ) : (
        <div className="space-y-3 text-sm text-ink-soft">
          <p>Nobody has ordered it, so it will be removed completely.</p>
          <p>
            It also disappears from shoppers' bags and wishlists, and its reviews are deleted.{' '}
            <strong className="text-ink">This can't be undone.</strong>
          </p>
        </div>
      )}
    </Modal>
  );
}
