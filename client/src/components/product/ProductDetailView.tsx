// client/src/components/product/ProductDetailView.tsx
// The whole product page as props, so it runs on mock data (Frontend) or the API (Integration).
// `onAddToBag` receives the chosen variant and quantity. The heart uses WishlistContext.
import { Check, Flame, Heart, Truck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Rating } from '@/components/ui/Rating';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import {
  getColorStock,
  getDiscountPercent,
  getSizes,
  getStock,
  kindFromCategory,
  toneFromId,
} from '@/lib/product';
import type { Product, ProductSummary, ProductVariant } from '@/types/product';
import { ProductGallery } from './ProductGallery';
import { ProductGrid } from './ProductGrid';
import { SizeGuideModal } from './SizeGuideModal';
import { useWishlistControls } from './WishlistContext';
import { ColorPicker, QuantityStepper, SizePicker } from './VariantPickers';

interface ProductDetailViewProps {
  product: Product;
  related?: ProductSummary[];
  /** The reviews section */
  reviews?: ReactNode;
  /** "Recently viewed" row under "You might also like" (CR-3) */
  recentlyViewed?: ReactNode;
  isRelatedLoading?: boolean;
  onAddToBag: (variant: ProductVariant, quantity: number) => void | Promise<void>;
  isAdding?: boolean;
}

const LOW_STOCK = 3;

export function ProductDetailView({
  product,
  related = [],
  reviews,
  recentlyViewed,
  isRelatedLoading,
  onAddToBag,
  isAdding,
}: ProductDetailViewProps) {
  // Start on the first colour that still has stock
  const firstAvailable =
    product.colors.find((c) => getColorStock(product, c.name) > 0) ?? product.colors[0];
  const [color, setColor] = useState(firstAvailable?.name ?? '');
  const sizes = getSizes(product);
  const stockBySize = Object.fromEntries(sizes.map((s) => [s, getStock(product, color, s)]));
  // One-size products are pre-selected
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState<string>();
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const wishlist = useWishlistControls();
  const saved = wishlist?.isSaved(product._id) ?? false;

  const stock = size ? (stockBySize[size] ?? 0) : 0;
  const soldOut = product.totalStock === 0;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const unitPrice = product.finalPrice;
  const soldOutColors = product.colors
    .filter((c) => getColorStock(product, c.name) === 0)
    .map((c) => c.name);

  const changeColor = (next: string) => {
    setColor(next);
    // Keep the size only if it's in stock in the new colour
    if (size && getStock(product, next, size) === 0) setSize(sizes.length === 1 ? sizes[0] : null);
    setQuantity(1);
  };

  const handleAdd = () => {
    if (!size) {
      setSizeError('Please choose a size');
      return;
    }
    const variant = product.variants.find((v) => v.color === color && v.size === size);
    if (variant) void onAddToBag(variant, quantity);
  };

  return (
    <div className="container-site py-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: product.category.name, href: `/shop?category=${product.category.slug}` },
          { label: product.title },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ProductGallery
          images={product.images}
          title={product.title}
          tone={toneFromId(product._id)}
          kind={kindFromCategory(product.category.name)}
        />

        <div className="lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:self-start">
          <h1 className="text-4xl leading-tight">{product.title}</h1>
          {product.ratingCount > 0 ? (
            <a href="#reviews" className="mt-3 inline-block hover:opacity-80">
              <Rating value={product.ratingAvg} count={product.ratingCount} />
            </a>
          ) : (
            <a
              href="#reviews"
              className="mt-3 inline-block text-xs text-muted underline underline-offset-4"
            >
              No reviews yet
            </a>
          )}

          <p className="mt-4 flex items-baseline gap-3 font-mono text-2xl">
            <span className={discount ? 'text-error' : 'text-bronze'}>
              {formatPrice(unitPrice)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-base text-muted line-through">
                  <span className="sr-only">Was </span>
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm text-error">-{discount}%</span>
              </>
            )}
          </p>

          <p className="mt-6 border-t border-line pt-6 text-sm leading-relaxed text-ink-soft">
            {product.description}
          </p>

          <div className="mt-8 space-y-6">
            <ColorPicker
              colors={product.colors}
              value={color}
              onChange={changeColor}
              soldOutColors={soldOutColors}
            />
            <SizePicker
              sizes={sizes}
              value={size}
              onChange={(next) => {
                setSize(next);
                setSizeError(undefined);
                setQuantity(1);
              }}
              stockBySize={stockBySize}
              onOpenSizeGuide={sizes.length > 1 ? () => setSizeGuideOpen(true) : undefined}
              error={sizeError}
            />
          </div>

          <div className="mt-8 flex gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, stock)} />
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAdd}
              disabled={soldOut}
              isLoading={isAdding}
            >
              {soldOut ? (
                'Sold out'
              ) : (
                <>
                  Add to bag
                  <span className="hidden sm:inline">— {formatPrice(unitPrice * quantity)}</span>
                </>
              )}
            </Button>
            {wishlist && (
              <button
                type="button"
                onClick={() => wishlist.toggle(product._id, product.title)}
                aria-pressed={saved}
                aria-label="Save to wishlist"
                title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
                className="grid size-12 shrink-0 place-items-center border border-line transition-colors hover:border-ink"
              >
                <Heart className={cn('size-5 stroke-[1.5]', saved && 'fill-ink')} />
              </button>
            )}
          </div>

          <ul className="mt-4 space-y-1.5 text-xs text-ink-soft">
            {size && stock > 0 && stock <= LOW_STOCK && (
              // Low stock stands out (CR-3) — it helps people decide, and it's true
              <li className="flex items-center gap-2 text-sm font-medium text-bronze-dark">
                <Flame className="size-4" aria-hidden="true" />
                Only {stock} left in {size} — order soon
              </li>
            )}
            {size && stock > LOW_STOCK && (
              <li className="flex items-center gap-2">
                <Check className="size-3.5 text-success" aria-hidden="true" />
                In stock — ships in 1–3 days
              </li>
            )}
            <li className="flex items-center gap-2">
              <Truck className="size-3.5" aria-hidden="true" />
              Free delivery inside Dhaka over ৳3,000 · Cash on delivery available
            </li>
          </ul>

          <Accordion className="mt-8">
            <AccordionItem title="Fabric & fit" defaultOpen name="product-info">
              {product.material ? `${product.material}. ` : ''}True to size. If you're between
              sizes, choose the larger one for a relaxed fit.
            </AccordionItem>
            <AccordionItem title="Care" name="product-info">
              Machine wash cold on a gentle cycle, or hand wash. Dry flat in the shade. Cool iron on
              the reverse.
            </AccordionItem>
            <AccordionItem title="Delivery & returns" name="product-info">
              Inside Dhaka in 1–2 days, outside Dhaka in 3–5 days. Exchange or return within 7 days
              of delivery, unworn with tags.
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* Reviews (WEB-10) — passed in by ProductPage */}
      {reviews}

      {(isRelatedLoading || related.length > 0) && (
        <section aria-labelledby="related-heading" className="mt-20 border-t border-line pt-12">
          <p className="eyebrow">Complete the look</p>
          <h2 id="related-heading" className="mt-2 mb-8 text-3xl">
            You might also like
          </h2>
          <ProductGrid products={related} isLoading={isRelatedLoading} skeletonCount={4} />
        </section>
      )}

      {recentlyViewed}

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}
