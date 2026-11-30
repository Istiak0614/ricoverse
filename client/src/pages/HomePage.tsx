// client/src/pages/HomePage.tsx
// FRONTEND VERSION: product sections use mock data (mocks/products.ts).
// In WEB-4 Integration swaps `weeklyEdit` and `bestSellers` for React Query hooks
// (e.g. useProducts({ sort: 'newest', limit: 5 })) — the section components stay the same.
import { BestSellers } from '@/components/home/BestSellers';
import { CategoryRail } from '@/components/home/CategoryRail';
import { Hero } from '@/components/home/Hero';
import { PromoBanner } from '@/components/home/PromoBanner';
import { ServiceStrip } from '@/components/home/ServiceStrip';
import { StudioStory } from '@/components/home/StudioStory';
import { WeeklyEdit } from '@/components/home/WeeklyEdit';
import { bestSellers, weeklyEdit } from '@/mocks/products';

export function HomePage() {
  return (
    <>
      <Hero />
      <CategoryRail />
      <WeeklyEdit products={weeklyEdit} />
      <PromoBanner />
      <BestSellers products={bestSellers} />
      <StudioStory />
      <ServiceStrip />
    </>
  );
}
