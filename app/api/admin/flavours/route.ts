import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin, error, json, refreshStorefront, zodError } from '@/lib/api';
import { flavourInput } from '@/lib/validation';

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const flavours = await prisma.flavour.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  return json({ flavours });
}

export async function POST(req: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const parsed = flavourInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    const last = await prisma.flavour.aggregate({ _max: { sortOrder: true } });
    const flavour = await prisma.flavour.create({ data: { ...parsed.data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
    refreshStorefront();
    return json({ flavour }, 201);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') return error('That slug is already used by another flavour.', 409);
    throw e;
  }
}
