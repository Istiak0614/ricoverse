// client/src/components/product/ProductGallery.tsx
// Main image + thumbnails. With no photos yet, shows 4 placeholder views.
import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { ImageKind, ImageTone } from './ProductImage';
import { ProductImage } from './ProductImage';

interface ProductGalleryProps {
  images: string[];
  title: string;
  tone: ImageTone;
  kind: ImageKind;
}

const PLACEHOLDER_VIEWS = ['front', 'back', 'detail', 'on model'];
const PLACEHOLDER_TONES: ImageTone[] = ['sand', 'stone', 'taupe', 'cream'];

export function ProductGallery({ images, title, tone, kind }: ProductGalleryProps) {
  const [active, setActive] = useState(0);

  const slides =
    images.length > 0
      ? images.map((src, i) => ({ src, tone, alt: `${title}, image ${i + 1} of ${images.length}` }))
      : PLACEHOLDER_VIEWS.map((view, i) => ({
          src: undefined,
          tone: i === 0 ? tone : PLACEHOLDER_TONES[i],
          alt: `${title}, ${view} view`,
        }));
  const current = slides[Math.min(active, slides.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-[4/5] overflow-hidden bg-sand">
        <ProductImage
          key={active}
          src={current.src}
          alt={current.alt}
          tone={current.tone}
          kind={kind}
          loading="eager"
          className="animate-fade-in"
        />
      </div>

      {slides.length > 1 && (
        <ul className="grid grid-cols-4 gap-3" aria-label="Product images">
          {slides.map((slide, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${slide.alt}`}
                aria-current={i === active || undefined}
                className={cn(
                  'block aspect-square w-full overflow-hidden border-2 transition-colors',
                  i === active ? 'border-ink' : 'border-transparent hover:border-taupe',
                )}
              >
                <ProductImage src={slide.src} alt="" tone={slide.tone} kind={kind} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
