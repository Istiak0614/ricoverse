// client/src/pages/admin/AdminProductEditPage.tsx — /admin/products/new and /admin/products/:id
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { adminApi } from '@/api/admin.api';
import { getErrorMessage, getErrorStatus } from '@/api/axios';
import { useAdminCategories, useAdminProduct, useSaveProduct } from '@/hooks/useAdmin';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AdminProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = useAdminProduct(id);
  const { data: categories = [], isLoading: loadingCategories } = useAdminCategories();
  const save = useSaveProduct();

  if ((id && product.isLoading) || loadingCategories)
    return <Skeleton className="h-[40rem] w-full" />;
  if (id && getErrorStatus(product.error) === 404) return <NotFoundPage />;
  if (id && product.error) return <Alert>{getErrorMessage(product.error)}</Alert>;

  const upload = async (files: File[]) => {
    try {
      return await adminApi.uploadImages(files);
    } catch (e) {
      toast.error(
        getErrorStatus(e) === 503
          ? 'Photo upload is not set up yet (Cloudinary keys in server/.env).'
          : getErrorMessage(e),
      );
      return [];
    }
  };

  return (
    <ProductEditor
      // Re-mount when switching product so the form starts fresh
      key={id ?? 'new'}
      initial={id ? product.data : null}
      categories={categories}
      onUpload={upload}
      isSaving={save.isPending}
      serverError={save.error ? getErrorMessage(save.error) : null}
      onSubmit={(input) =>
        save.mutate(
          { id, input },
          {
            onSuccess: (p) => {
              toast.success(id ? 'Product saved' : 'Product created');
              if (!id) void navigate(`/admin/products/${p._id}`, { replace: true });
            },
          },
        )
      }
    />
  );
}
