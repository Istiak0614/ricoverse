// client/src/components/product/ProductCard.tsx
// Used in every product grid: home, shop, wishlist, "you might also like".
// The wishlist heart comes from WishlistContext (or the isWishlisted/onToggleWishlist props).
import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import { getDiscountPercent, isNewProduct, kindFromCategory, toneFromId } from '@/lib/product';
import type { ProductSummary } from '@/types/product';
import { ProductImage } from './ProductImage';
import { useWishlistControls } from './WishlistContext';

interface ProductCardProps {
  product: ProductSummary;
  /** Taller image for featured slots */
  size?: 'default' | 'large';
  /** Overrides WishlistContext (e.g. on the wishlist page) */
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  /** Load the image immediately (cards in the first screen) */
  priority?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  size = 'default',
  isWishlisted: isWishlistedProp,
  onToggleWishlist: onToggleWishlistProp,
  priority,
  className,
}: ProductCardProps) {
  const wishlist = useWishlistControls();
  const isWishlisted = isWishlistedProp ?? wishlist?.isSaved(product._id) ?? false;
  const onToggleWishlist =
    onToggleWishlistProp ??
    (wishlist ? (id: string) => wishlist.toggle(id, product.title) : undefined);
  const { title, slug, price, discountPrice, images, colors, material, category, createdAt } =
    product;
  const soldOut = product.totalStock === 0;
  const href = `/product/${slug}`;
  const discount = getDiscountPercent(price, discountPrice);
  const onSale = discount > 0;
  const kind = kindFromCategory(category.name);

  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div
        className={cn(
          'relative overflow-hidden bg-sand',
          size === 'large' ? 'aspect-[4/5] lg:aspect-auto lg:flex-1' : 'aspect-[3/4]',
        )}
      >
        <Link to={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <ProductImage
            src={images[0]}
            alt=""
            tone={product.tone ?? toneFromId(product._id)}
            kind={kind}
            loading={priority ? 'eager' : 'lazy'}
            className={cn(
              'transition-transform duration-700 ease-out group-hover:scale-[1.03]',
              soldOut && 'opacity-60',
            )}
          />
          {images[1] && (
            <ProductImage
              src={images[1]}
              alt=""
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1">
          {soldOut && <Badge tone="neutral">Sold out</Badge>}
          {!soldOut && isNewProduct(createdAt) && <Badge>New</Badge>}
          {!soldOut && onSale && <Badge tone="sale">-{discount}%</Badge>}
        </div>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(product._id)}
            aria-pressed={isWishlisted}
            // Toggle button: the label stays the same, aria-pressed says whether it's saved
            aria-label={`Save ${title} to wishlist`}
            className="absolute top-2 right-2 z-10 grid size-9 place-items-center rounded-pill bg-paper/80 text-ink opacity-100 backdrop-blur transition-opacity hover:bg-paper data-[active=true]:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            data-active={isWishlisted}
          >
            <Heart className={cn('size-4 stroke-[1.5]', isWishlisted && 'fill-ink')} />
          </button>
        )}
      </div>

      <div className="flex items-start justify-between gap-3 bg-paper pt-3 pb-1">
        <div className="min-w-0">
          <h3 className="truncate font-display text-base leading-snug">
            <Link to={href} className="after:absolute after:inset-0 after:content-['']">
              {title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted">
            {[material, colors.length > 1 ? `${colors.length} colours` : colors[0]?.name]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <p className="shrink-0 text-right font-mono text-sm">
          {onSale ? (
            <>
              <span className="text-error">{formatPrice(discountPrice ?? price)}</span>
              <span className="block text-xs text-muted line-through">{formatPrice(price)}</span>
            </>
          ) : (
            formatPrice(price)
          )}
        </p>
      </div>
    </article>
  );
}
