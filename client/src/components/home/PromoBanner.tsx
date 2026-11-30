// client/src/components/home/PromoBanner.tsx
// Full-width campaign banner. Swap the arch placeholder for a campaign photo later.
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';

export function PromoBanner() {
  return (
    <section aria-labelledby="promo-heading" className="bg-sand">
      <div className="container-site grid items-center gap-10 py-14 md:grid-cols-2 lg:py-20">
        <div className="max-w-md">
          <p className="eyebrow text-bronze-dark">The leather capsule</p>
          <h2 id="promo-heading" className="mt-3 text-4xl leading-tight sm:text-5xl">
            Carry it every day, for years.
          </h2>
          <p className="mt-4 text-ink-soft">
            Full-grain leather totes, crossbodies and wallets, hand-finished in Dhaka. They soften
            and darken beautifully with use.
          </p>
          <Link
            to="/shop?category=bags"
            className="mt-8 inline-flex h-12 items-center bg-ink px-8 font-mono text-sm tracking-[0.12em] text-paper uppercase transition-colors hover:bg-bronze-dark"
          >
            Shop the capsule
          </Link>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-x-[12%] top-0 bottom-0 overflow-hidden rounded-t-full">
            <ProductImage tone="clay" kind="bag" alt="Tan leather structured tote" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-taupe/70" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
