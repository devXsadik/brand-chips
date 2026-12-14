import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin, error, json, refreshStorefront, zodError } from '@/lib/api';
import { OBJECT_ID, flavourInput } from '@/lib/validation';

type Ctx = { params: { id: string } };
const idOf = (p: Ctx['params']) => (OBJECT_ID.test(p.id) ? p.id : null);

export async function GET(_: Request, { params }: Ctx) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const id = idOf(params);
  const flavour = id ? await prisma.flavour.findUnique({ where: { id } }) : null;
  return flavour ? json({ flavour }) : error('Flavour not found', 404);
}

/** Full or partial update (the list page sends just { active }). */
export async function PUT(req: Request, { params }: Ctx) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const id = idOf(params);
  if (!id) return error('Flavour not found', 404);
  const parsed = flavourInput.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    const flavour = await prisma.flavour.update({ where: { id }, data: parsed.data });
    refreshStorefront();
    return json({ flavour });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2025') return error('Flavour not found', 404);
      if (e.code === 'P2002') return error('That slug is already used by another flavour.', 409);
    }
    throw e;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const id = idOf(params);
  if (!id) return error('Flavour not found', 404);
  try {
    await prisma.flavour.delete({ where: { id } });
    refreshStorefront();
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2025') return error('Flavour not found', 404);
      if (e.code === 'P2003' || e.code === 'P2014') return error('This flavour has orders, so it cannot be deleted. Set it to inactive instead.', 409);
    }
    throw e;
  }
}
