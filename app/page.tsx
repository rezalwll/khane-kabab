import { AboutSection } from '@/components/home/about-section';
import { FinalCta } from '@/components/home/final-cta';
import { Hero } from '@/components/home/hero';
import { RestaurantInfo } from '@/components/home/home-layout';
import { Kitchen } from '@/components/home/kitchen';
import { PopularFoods } from '@/components/home/popular-foods';
import { WhyUs } from '@/components/home/why-us';

export default function Home() {
  return (
    <main className="kabab-home">
      <Hero />
      <RestaurantInfo />
      <AboutSection />
      <WhyUs />
      <PopularFoods />
      <Kitchen />
      <FinalCta />
    </main>
  );
}
