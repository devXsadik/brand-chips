import 'server-only';
import type { Flavour as DbFlavour } from '@prisma/client';
import { flavours as fallback, type Flavour, type SpiceLevel } from '@/data/flavours';
import { prisma } from './prisma';

export function toFlavour(f: DbFlavour): Flavour {
  return {
    id: f.id,
    slug: f.slug,
    name: f.name,
    shortName: f.shortName,
    tagline: f.tagline,
    description: f.description,
    packetImage: f.packetImage,
    chipImage: f.chipImage,
    colors: { bgFrom: f.bgFrom, bgTo: f.bgTo, ring: f.ring, accent: f.accent, text: f.textColor, seasoning: f.seasoning },
    price: f.price,
    weight: f.weight,
    spiceLevel: Math.max(0, Math.min(3, f.spiceLevel)) as SpiceLevel,
    ingredients: f.ingredients,
    allergens: f.allergens,
    inStock: f.active && f.stock > 0,
    bestseller: f.bestseller,
  };
}

const warn = (e: unknown) =>
  console.warn('[flavours] database unavailable, using built-in data:', e instanceof Error ? e.message.split('\n')[0] : e);

/** Active flavours in carousel order. Falls back to data/flavours.ts if the database is unreachable. */
export async function getFlavours(): Promise<Flavour[]> {
  try {
    const rows = await prisma.flavour.findMany({ where: { active: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    return rows.map(toFlavour);
  } catch (e) {
    warn(e);
    return fallback;
  }
}

export async function getFlavourBySlug(slug: string): Promise<Flavour | null> {
  try {
    const row = await prisma.flavour.findFirst({ where: { slug, active: true } });
    return row ? toFlavour(row) : null;
  } catch (e) {
    warn(e);
    return fallback.find((f) => f.slug === slug) ?? null;
  }
}
