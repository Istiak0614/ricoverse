// client/src/pages/ProductPage.tsx
// FRONTEND VERSION: shows a mock product. Try /product/the-column-dress
// Integration replaces this with useProduct(slug) + useRelatedProducts(slug).
import { useParams } from 'react-router';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { getMockProduct, mockProducts } from '@/mocks/products';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProductPage() {
  const { slug = '' } = useParams();
  const product = getMockProduct(slug);

  if (!product) return <NotFoundPage />;

  return (
    <ProductDetailView
      product={product}
      related={mockProducts.filter((p) => p.slug !== slug).slice(0, 4)}
      onAddToBag={(variant, quantity) => console.info('Mock add to bag', variant.sku, quantity)}
    />
  );
}
