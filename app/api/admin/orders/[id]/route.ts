import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin, error, json, zodError } from '@/lib/api';
import { allowedTransitions, ORDER_STATUSES, STOCK_HELD } from '@/lib/validation';

const body = z.object({ status: z.enum(ORDER_STATUSES) });

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
  if (!order) return error('Order not found', 404);
  const next = parsed.data.status;
  if (!allowedTransitions(order.status, order.paymentMethod).includes(next)) {
    return error(`An order that is ${order.status.toLowerCase()} cannot be set to ${next.toLowerCase()}.`, 409);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Only the first request moves the order on (protects against double clicks / two admins).
    const moved = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: {
        status: next,
        // Cash on delivery: delivered means the cash was collected.
        ...(next === 'DELIVERED' && order.paymentMethod === 'COD' ? { paidAt: new Date() } : {}),
      },
    });
    if (moved.count === 0) return null;
    // Cancelling an order that was holding stock puts it back. (Refund online payments in the SSLCommerz panel.)
    if (next === 'CANCELLED' && STOCK_HELD.includes(order.status)) {
      for (const i of order.items) await tx.flavour.update({ where: { id: i.flavourId }, data: { stock: { increment: i.quantity } } });
    }
    return tx.order.findUnique({ where: { id: order.id } });
  });
  if (!updated) return error('This order was just changed by someone else. Please reload.', 409);
  return json({ order: updated });
}
