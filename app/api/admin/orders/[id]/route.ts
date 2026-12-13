import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin, error, json, zodError } from '@/lib/api';
import { ALLOWED_TRANSITIONS, ORDER_STATUSES } from '@/lib/validation';

const body = z.object({ status: z.enum(ORDER_STATUSES) });

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
  if (!order) return error('Order not found', 404);
  const next = parsed.data.status;
  if (!ALLOWED_TRANSITIONS[order.status].includes(next)) {
    return error(`An order that is ${order.status.toLowerCase()} cannot be set to ${next.toLowerCase()}.`, 409);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Cancelling a paid order puts its stock back. (Refund the customer in the SSLCommerz panel.)
    if (order.status === 'PAID' && next === 'CANCELLED') {
      for (const i of order.items) await tx.flavour.update({ where: { id: i.flavourId }, data: { stock: { increment: i.quantity } } });
    }
    return tx.order.update({ where: { id: order.id }, data: { status: next } });
  });
  return json({ order: updated });
}
