import 'server-only';
import { randomBytes } from 'node:crypto';
import type { z } from 'zod';
import { prisma } from './prisma';
import { deliveryFor } from './pricing';
import type { orderInput } from './validation';
import { validatePayment, type Validation } from './sslcommerz';

export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const newTranId = () => `CR${Date.now().toString(36).toUpperCase()}${randomBytes(4).toString('hex').toUpperCase()}`;

/** Creates a PENDING order. Prices, delivery and totals come only from the database. */
export async function createOrder(input: z.infer<typeof orderInput>) {
  // Merge duplicate lines from the client.
  const qty = new Map<number, number>();
  for (const i of input.items) qty.set(i.flavourId, Math.min(50, (qty.get(i.flavourId) ?? 0) + i.qty));

  const rows = await prisma.flavour.findMany({ where: { id: { in: [...qty.keys()] }, active: true } });
  if (rows.length !== qty.size) throw new OrderError('Some items in your bag are no longer available. Please review your bag.', 409);

  for (const f of rows) {
    if (f.stock < qty.get(f.id)!) throw new OrderError(`Only ${f.stock} left of ${f.name}. Please reduce the quantity.`, 409);
  }

  const items = rows.map((f) => ({ flavourId: f.id, name: f.name, unitPrice: f.price, quantity: qty.get(f.id)! }));
  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const deliveryFee = deliveryFor(subtotal);
  const c = input.customer;

  return prisma.order.create({
    data: {
      tranId: newTranId(),
      customerName: c.customerName,
      phone: c.phone,
      email: c.email.toLowerCase(),
      address: c.address,
      city: c.city,
      note: c.note || null,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      items: { create: items },
    },
    include: { items: true },
  });
}

/**
 * Validates a payment with SSLCommerz and, if it checks out, marks the order PAID and takes the stock.
 * Safe to call more than once (success redirect and IPN both call it).
 */
export async function confirmPayment(valId: string, tranId: string): Promise<{ ok: boolean; orderId?: string; reason?: string }> {
  const order = await prisma.order.findUnique({ where: { tranId }, include: { items: true } });
  if (!order) return { ok: false, reason: 'unknown transaction' };
  if (order.status !== 'PENDING') return { ok: order.status !== 'CANCELLED', orderId: order.id, reason: `already ${order.status}` };

  const v: Validation | null = await validatePayment(valId);
  const currency = v?.currency_type ?? v?.currency;
  const valid =
    !!v &&
    (v.status === 'VALID' || v.status === 'VALIDATED') &&
    v.tran_id === order.tranId &&
    currency === 'BDT' &&
    Math.round(Number(v.amount)) === order.total;
  if (!valid) return { ok: false, orderId: order.id, reason: 'validation failed' };

  await prisma.$transaction(async (tx) => {
    // Only the first caller flips PENDING -> PAID and takes stock.
    const flipped = await tx.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'PAID', valId: v.val_id, bankTranId: v.bank_tran_id ?? null, cardType: v.card_type ?? null, paidAt: new Date() },
    });
    if (flipped.count === 0) return;
    for (const i of order.items) {
      await tx.flavour.update({ where: { id: i.flavourId }, data: { stock: { decrement: i.quantity } } });
    }
  });
  return { ok: true, orderId: order.id };
}

export async function cancelPending(tranId: string) {
  const order = await prisma.order.findUnique({ where: { tranId } });
  if (!order) return null;
  await prisma.order.updateMany({ where: { id: order.id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
  return order.id;
}
