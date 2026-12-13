import type { MetadataRoute } from 'next';
import { getFlavours } from '@/lib/flavours.server';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const flavours = await getFlavours();
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    ...flavours.map((f) => ({
      url: `${SITE_URL}/flavours/${f.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
