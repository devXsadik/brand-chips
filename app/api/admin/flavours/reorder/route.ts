import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin, json, refreshStorefront, zodError } from '@/lib/api';
import { objectId } from '@/lib/validation';

const body = z.object({ ids: z.array(objectId).min(1).max(500) });

/** Saves the carousel order: ids in their new order. */
export async function PUT(req: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  await prisma.$transaction(parsed.data.ids.map((id, i) => prisma.flavour.update({ where: { id }, data: { sortOrder: i } })));
  refreshStorefront();
  return json({ ok: true });
}
