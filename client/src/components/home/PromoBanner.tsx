// client/src/components/home/PromoBanner.tsx
// Full-width campaign banner: the kids edit.
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { pexelsPhoto, promoPhoto } from '@/lib/photos';

export function PromoBanner() {
  return (
    <section aria-labelledby="promo-heading" className="bg-sand">
      <div className="container-site grid items-center gap-10 py-14 md:grid-cols-2 lg:py-20">
        <div className="max-w-md">
          <p className="eyebrow text-bronze-dark">The kids edit</p>
          <h2 id="promo-heading" className="mt-3 text-4xl leading-tight sm:text-5xl">
            Dressed up for Eid, ready for play.
          </h2>
          <p className="mt-4 text-ink-soft">
            Soft cottons, easy press-studs and twirly party dresses for ages 2 to 11 — made to be
            handed down, not thrown out.
          </p>
          <Link
            to="/shop?gender=kids"
            className="mt-8 inline-flex h-12 items-center bg-ink px-8 font-mono text-sm tracking-[0.12em] text-paper uppercase transition-colors hover:bg-bronze-dark"
          >
            Shop kids
          </Link>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-x-[12%] top-0 bottom-0 overflow-hidden rounded-t-full">
            <ProductImage
              src={pexelsPhoto(promoPhoto.id, 900)}
              alt={promoPhoto.alt}
              tone="clay"
              kind="dress"
              sizes="(min-width: 768px) 40vw, 90vw"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-taupe/70" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
