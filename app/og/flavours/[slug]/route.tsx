import { getFlavourBySlug } from '@/lib/flavours.server';
import { ogCard } from '@/lib/og';

// Share image for a flavour at a stable URL (/og/flavours/<slug>), used by the page metadata and Product JSON-LD.
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const f = await getFlavourBySlug(params.slug);
  if (!f) return new Response('Not found', { status: 404 });
  const img = await ogCard({
    eyebrow: `${f.weight} · Potato chips`,
    title: f.name,
    subtitle: f.tagline,
    price: `BDT ${f.price}`, // the share-card fonts have no ৳ glyph
    colors: f.colors,
    packetLabel: f.shortName || f.name,
  });
  img.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return img;
}
