import type { Flavour } from '@/data/flavours';

export const SITE_NAME = 'CRUNCHO';
export const SITE_TAGLINE = 'Crunch in every colour';
export const SITE_DESCRIPTION =
  'Seven bold potato chip flavours, from Classic Salted to Sweet Chilli. Order online with bKash, Nagad or card, delivered across Bangladesh.';

/** Absolute base URL. On Vercel, falls back to the deployment URL when NEXT_PUBLIC_SITE_URL is not set. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`);

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: abs('/icon.svg'),
  };
}

export function websiteLd() {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL };
}

export function productLd(f: Flavour) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${SITE_NAME} ${titleCase(f.name)} Potato Chips`,
    description: f.description || f.tagline,
    sku: f.slug,
    image: abs(flavourOgImage(f.slug)),
    brand: { '@type': 'Brand', name: SITE_NAME },
    weight: f.weight,
    offers: {
      '@type': 'Offer',
      url: abs(`/flavours/${f.slug}`),
      price: f.price.toFixed(2),
      priceCurrency: 'BDT',
      availability: f.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

export function breadcrumbLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** "CHEDDAR & SOUR CREAM" → "Cheddar & Sour Cream" for titles and descriptions. */
const ACRONYMS = /\b(bbq)\b/gi;
export const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|[\s(-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
    .replace(ACRONYMS, (w) => w.toUpperCase());

export const flavourOgImage = (slug: string) => `/og/flavours/${slug}`;
