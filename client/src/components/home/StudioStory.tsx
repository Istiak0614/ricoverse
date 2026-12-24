// client/src/components/home/StudioStory.tsx
// Brand story block. Edit the copy with the real RICOVERSE story.
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { pexelsPhoto, studioPhotos } from '@/lib/photos';

export function StudioStory() {
  return (
    <section aria-labelledby="story-heading" className="bg-cream py-16 lg:py-24">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="grid grid-cols-2 gap-3">
          <div className="aspect-[3/4] overflow-hidden">
            <ProductImage
              src={pexelsPhoto(studioPhotos[0].id, 700)}
              alt={studioPhotos[0].alt}
              tone="taupe"
              sizes="(min-width: 1024px) 22vw, 45vw"
            />
          </div>
          <div className="mt-12 aspect-[3/4] overflow-hidden">
            <ProductImage
              src={pexelsPhoto(studioPhotos[1].id, 700)}
              alt={studioPhotos[1].alt}
              tone="stone"
              sizes="(min-width: 1024px) 22vw, 45vw"
            />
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
