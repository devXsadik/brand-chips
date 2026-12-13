import type { Metadata } from 'next';
import HeroCarousel from '@/components/hero/HeroCarousel';
import FlavourGrid from '@/components/sections/FlavourGrid';
import BrandStory from '@/components/sections/BrandStory';
import Perks from '@/components/sections/Perks';
import FAQ from '@/components/sections/FAQ';
import CTA from '@/components/sections/CTA';
import { getFlavours } from '@/lib/flavours.server';

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  // Same source as GET /api/flavours, read directly on the server.
  const flavours = await getFlavours();
  if (flavours.length === 0) {
    return (
      <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-6 text-center">
        <p className="font-display text-4xl uppercase">New flavours coming soon</p>
      </main>
    );
  }
  return (
    <main id="main">
      <HeroCarousel flavours={flavours} />
      <FlavourGrid flavours={flavours} />
      <BrandStory flavours={flavours} />
      <Perks />
      <FAQ />
      <CTA left={flavours[1 % flavours.length]} right={flavours[4 % flavours.length]} />
    </main>
  );
}
