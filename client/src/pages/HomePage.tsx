// client/src/pages/HomePage.tsx
// Product sections load from the API; the rest of the page is static content.
import { BestSellers } from '@/components/home/BestSellers';
import { CategoryRail } from '@/components/home/CategoryRail';
import { Hero } from '@/components/home/Hero';
import { PromoBanner } from '@/components/home/PromoBanner';
import { ServiceStrip } from '@/components/home/ServiceStrip';
import { StudioStory } from '@/components/home/StudioStory';
import { WeeklyEdit } from '@/components/home/WeeklyEdit';
import { useProducts } from '@/hooks/useProducts';

export function HomePage() {
  const newest = useProducts({ sort: 'newest', limit: 5 });
  const popular = useProducts({ sort: 'popular', limit: 8 });

  return (
    <>
      <Hero />
      <CategoryRail />
      {/* If a section fails to load it simply hides: the home page should never show an error */}
      <WeeklyEdit products={newest.data?.products ?? []} isLoading={newest.isPending} />
      <PromoBanner />
      <BestSellers products={popular.data?.products ?? []} isLoading={popular.isPending} />
      <StudioStory />
      <ServiceStrip />
    </>
  );
}
