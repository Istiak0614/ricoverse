// client/src/components/product/ProductImage.tsx
// Shows a product photo, or a tonal placeholder if there is no photo or it fails to load.
import { Footprints, Gem, Shirt, ShoppingBag, Watch } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';

export type ImageTone = 'clay' | 'stone' | 'olive' | 'sand' | 'taupe' | 'cream';
export type ImageKind = 'shirt' | 'dress' | 'bag' | 'shoe' | 'watch' | 'jewellery';

const toneBg: Record<ImageTone, string> = {
  clay: 'bg-gradient-to-br from-[#d8bea2] to-clay',
  stone: 'bg-gradient-to-br from-[#d3ccc1] to-stone',
  olive: 'bg-gradient-to-br from-[#b2ae93] to-olive',
  sand: 'bg-gradient-to-br from-[#efe5d6] to-sand',
  taupe: 'bg-gradient-to-br from-[#e2d2bf] to-taupe',
  cream: 'bg-gradient-to-br from-cream to-[#e6dccd]',
};

const icons = {
  shirt: Shirt,
  dress: Shirt,
  bag: ShoppingBag,
  shoe: Footprints,
  watch: Watch,
  jewellery: Gem,
} as const;

interface ProductImageProps {
  src?: string;
  alt: string;
  tone?: ImageTone;
  kind?: ImageKind;
  className?: string;
  /** Use "eager" for images visible on first load (hero), "lazy" elsewhere */
  loading?: 'lazy' | 'eager';
  sizes?: string;
}

export function ProductImage({
  src,
  alt,
  tone = 'sand',
  kind = 'shirt',
  className,
  loading = 'lazy',
  sizes,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        sizes={sizes}
        onError={() => setFailed(true)}
        className={cn('size-full object-cover', className)}
      />
    );
  }

  const Icon = icons[kind];
  return (
    <div
      // Decorative placeholders (alt="") are hidden from screen readers; others act as an image
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      className={cn('grid size-full place-items-center', toneBg[tone], className)}
    >
      <Icon className="size-1/4 max-h-24 max-w-24 stroke-[0.75] text-ink/15" aria-hidden="true" />
    </div>
  );
}
