// client/src/pages/admin/AdminCategoriesPage.tsx
import { CategoriesView } from '@/components/admin/CategoriesView';
import { Alert } from '@/components/ui/Alert';
import { getErrorMessage } from '@/api/axios';
import { useAdminCategories, useCategoryActions } from '@/hooks/useAdmin';

export function AdminCategoriesPage() {
  const { data = [], isLoading, error } = useAdminCategories();
  const { save, remove } = useCategoryActions();
  return (
    <>
      {error && <Alert className="mb-6">{getErrorMessage(error)}</Alert>}
      <CategoriesView
        categories={data}
        isLoading={isLoading}
        isSaving={save.isPending || remove.isPending}
        onSave={(input, id) => save.mutateAsync({ id, input })}
        onDelete={(c) => remove.mutate(c._id)}
      />
    </>
  );
}
