// client/src/components/home/StudioStory.tsx
// Brand story block. Edit the copy with the real RICOVERSE story.
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';

export function StudioStory() {
  return (
    <section aria-labelledby="story-heading" className="bg-cream py-16 lg:py-24">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="grid grid-cols-2 gap-3">
          <div className="aspect-[3/4] overflow-hidden">
            <ProductImage tone="taupe" kind="shirt" alt="Fabric swatches on the studio table" />
          </div>
          <div className="mt-12 aspect-[3/4] overflow-hidden">
            <ProductImage tone="stone" kind="dress" alt="A tailor finishing a seam by hand" />
          </div>
        </div>

        <div className="max-w-lg">
          <p className="eyebrow">From our studio</p>
          <h2 id="story-heading" className="mt-3 text-4xl leading-tight sm:text-5xl">
            Fewer pieces, <span className="text-bronze italic">better made.</span>
          </h2>
          <p className="mt-5 text-ink-soft">
            Every RICOVERSE piece starts as a sketch in our Dhaka studio. We choose natural fibres,
            work with small local workshops, and make in small runs — so nothing is wasted and
            everything is made to be kept.
          </p>
          <Link
            to="/about"
            className="mt-8 inline-block font-mono text-sm tracking-[0.12em] uppercase underline underline-offset-8 hover:text-bronze"
          >
            Read our story
          </Link>
        </div>
      </div>
    </section>
  );
}
