// client/src/pages/ProductPage.tsx
// Product details from the API. Add-to-bag is connected to the cart in WEB-6.
import { AxiosError } from 'axios';
import { useParams } from 'react-router';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/axios';
import { ProductDetailSkeleton } from '@/components/product/ProductDetailSkeleton';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { Alert } from '@/components/ui/Alert';
import { useProduct, useRelatedProducts } from '@/hooks/useProducts';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProductPage() {
  const { slug } = useParams();
  const product = useProduct(slug);
  const related = useRelatedProducts(slug);

  if (product.isPending) return <ProductDetailSkeleton />;

  if (product.isError) {
    if (product.error instanceof AxiosError && product.error.response?.status === 404) {
      return <NotFoundPage />;
    }
    return (
      <div className="container-site py-16">
        <Alert>{getErrorMessage(product.error)}</Alert>
      </div>
    );
  }

  const item = product.data;

  return (
    <>
      <title>{`${item.title} — RICOVERSE`}</title>
      <meta name="description" content={item.description.slice(0, 155)} />
      <ProductDetailView
        // Remount when navigating to another product, so the colour/size choice resets
        key={item._id}
        product={item}
        related={related.data}
        isRelatedLoading={related.isPending}
        onAddToBag={(variant, quantity) => {
          toast.success(`${item.title} (${variant.color}, ${variant.size}) × ${quantity}`, {
            description: 'The bag is connected in the next module (WEB-6).',
          });
        }}
      />
    </>
  );
}
