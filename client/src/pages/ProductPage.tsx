// client/src/pages/ProductPage.tsx
// Product details from the API. "Add to bag" adds to the cart and opens the bag drawer.
import { AxiosError } from 'axios';
import { useParams } from 'react-router';
import { getErrorMessage } from '@/api/axios';
import { ProductDetailSkeleton } from '@/components/product/ProductDetailSkeleton';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { ProductReviews } from '@/components/reviews/ProductReviews';
import { Alert } from '@/components/ui/Alert';
import { useCart } from '@/hooks/useCart';
import { useProduct, useRelatedProducts } from '@/hooks/useProducts';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProductPage() {
  const { slug } = useParams();
  const product = useProduct(slug);
  const related = useRelatedProducts(slug);
  const bag = useCart();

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
        onAddToBag={async (variant, quantity) => {
          await bag.addItem(item._id, variant, quantity);
        }}
        isAdding={bag.isAdding}
        reviews={<ProductReviews productId={item._id} slug={item.slug} />}
      />
    </>
  );
}
