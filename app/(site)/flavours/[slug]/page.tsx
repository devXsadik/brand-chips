import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFlavourBySlug, getFlavours } from '@/lib/flavours.server';
import FlavourHero from '@/components/flavour/FlavourHero';
import FlavourDetails from '@/components/flavour/FlavourDetails';
import RelatedSlider from '@/components/flavour/RelatedSlider';
import ThemeSetter from '@/components/ui/ThemeSetter';
import JsonLd from '@/components/seo/JsonLd';
import { SITE_NAME, breadcrumbLd, flavourOgImage, productLd, titleCase } from '@/lib/seo';

type Props = { params: { slug: string } };

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getFlavours()).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await getFlavourBySlug(params.slug);
  if (!f) return { title: 'Flavour not found', robots: { index: false } };
  const title = `${titleCase(f.name)} Potato Chips`;
  const images = [{ url: flavourOgImage(f.slug), width: 1200, height: 630, alt: `${SITE_NAME} ${titleCase(f.name)}` }];
  const description = `${f.tagline} ${f.weight} bag for ৳${f.price}. Order online, delivered across Bangladesh.`;
  return {
    title,
    description,
    alternates: { canonical: `/flavours/${f.slug}` },
    openGraph: { type: 'website', siteName: SITE_NAME, title: `${title} | ${SITE_NAME}`, description, url: `/flavours/${f.slug}`, images },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE_NAME}`, description, images },
  };
}

export default async function FlavourPage({ params }: Props) {
  const [flavour, all] = await Promise.all([getFlavourBySlug(params.slug), getFlavours()]);
  if (!flavour) notFound();
  // Next flavours in carousel order first, so every page suggests a different set.
  const i = all.findIndex((f) => f.id === flavour.id);
  const related = i < 0 ? all : [...all.slice(i + 1), ...all.slice(0, i)];

  return (
    <main id="main">
      <JsonLd
        data={[
          productLd(flavour),
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: titleCase(flavour.name), path: `/flavours/${flavour.slug}` },
          ]),
        ]}
      />
      <ThemeSetter colors={flavour.colors} />
      <FlavourHero flavour={flavour} />
      <FlavourDetails flavour={flavour} />
      {related.length > 0 && <RelatedSlider flavours={related} />}
    </main>
  );
}
