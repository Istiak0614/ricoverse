// client/src/components/home/Hero.tsx
// Centered editorial headline over a row of looks. Replace the placeholder tiles
// with campaign photos by passing `src` to each ProductImage.
import { Link } from 'react-router';
import { ProductImage, type ImageKind, type ImageTone } from '@/components/product/ProductImage';
import { cn } from '@/lib/cn';

const looks: { tone: ImageTone; kind: ImageKind; alt: string }[] = [
  { tone: 'cream', kind: 'shirt', alt: 'Ivory linen overshirt look' },
  { tone: 'taupe', kind: 'dress', alt: 'Taupe column dress look' },
  { tone: 'clay', kind: 'shirt', alt: 'Camel tailored blazer look' },
  { tone: 'stone', kind: 'dress', alt: 'Stone three-piece look' },
  { tone: 'sand', kind: 'shirt', alt: 'Sand panjabi look' },
  { tone: 'olive', kind: 'dress', alt: 'Olive wrap dress look' },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden bg-paper">
      <div className="container-site flex flex-col items-center pt-14 pb-10 text-center sm:pt-20">
        <p className="eyebrow">The new season · Autumn 2026</p>
        <h1 id="hero-heading" className="mt-4 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
          Made to be worn,
          <br />
          <span className="text-bronze italic">made to be kept.</span>
        </h1>
        <p className="mt-6 max-w-lg text-base text-ink-soft">
          Considered clothing and accessories for every season — designed in Dhaka, built to last
          beyond the trend.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop?sort=newest"
            className="inline-flex h-12 items-center bg-ink px-8 font-mono text-sm tracking-[0.12em] text-paper uppercase transition-colors hover:bg-bronze-dark"
          >
            Explore the collection
          </Link>
          <Link
            to="/shop?tag=eid"
            className="inline-flex h-12 items-center border border-ink px-8 font-mono text-sm tracking-[0.12em] uppercase transition-colors hover:bg-ink hover:text-paper"
          >
            The Eid edit
          </Link>
        </div>
      </div>

      {/* Row of looks: 3 on phones, 6 on desktop, slightly staggered like a line-up */}
      <ul className="grid grid-cols-3 gap-2 px-2 sm:gap-3 lg:grid-cols-6">
        {looks.map((look, i) => (
          <li
            key={look.alt}
            className={cn(
              'aspect-[3/4] overflow-hidden',
              i >= 3 && 'hidden lg:block',
              i % 2 === 1 && 'lg:translate-y-6',
            )}
          >
            <ProductImage tone={look.tone} kind={look.kind} alt={look.alt} loading="eager" />
          </li>
        ))}
      </ul>
      <div className="h-10 lg:h-16" />
    </section>
  );
}
