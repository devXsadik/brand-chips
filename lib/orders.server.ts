import 'server-only';
import { randomBytes } from 'node:crypto';
import type { z } from 'zod';
import { prisma } from './prisma';
import { quote } from './pricing';
import type { orderInput } from './validation';
import { validatePayment, type Validation } from './sslcommerz';

export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const newTranId = () => `CR${Date.now().toString(36).toUpperCase()}${randomBytes(4).toString('hex').toUpperCase()}`;

/**
 * Creates an order. Prices, discount, delivery and totals come only from the database and lib/pricing.
 * - ONLINE: status PENDING; stock is taken when the payment is confirmed.
 * - COD: status CONFIRMED; stock is reserved now, atomically, so two buyers can't both get the last bag.
 */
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
  const q = quote(subtotal, items.reduce((n, i) => n + i.quantity, 0));
  const c = input.customer;
  const cod = input.paymentMethod === 'COD';

  return prisma.$transaction(async (tx) => {
    if (cod) {
      for (const i of items) {
        const taken = await tx.flavour.updateMany({
          where: { id: i.flavourId, stock: { gte: i.quantity } },
          data: { stock: { decrement: i.quantity } },
        });
        if (taken.count === 0) throw new OrderError(`${i.name} just sold out. Please update your bag.`, 409);
      }
    }
    return tx.order.create({
      data: {
        tranId: newTranId(),
        status: cod ? 'CONFIRMED' : 'PENDING',
        paymentMethod: cod ? 'COD' : 'ONLINE',
        customerName: c.customerName,
        phone: c.phone,
        email: c.email.toLowerCase(),
        address: c.address,
        city: c.city,
        note: c.note || null,
        subtotal: q.subtotal,
        discount: q.discount,
        deliveryFee: q.delivery,
        total: q.total,
        items: { create: items },
      },
      include: { items: true },
    });
  });
}

/** Last 10 digits of a Bangladeshi mobile number, so 01712…, +8801712… and 8801712… all match. */
export const phoneKey = (p: string) => p.replace(/\D/g, '').slice(-10);

/** Public order lookup: needs the order number AND the phone used on the order. */
export async function trackOrder(tranId: string, phone: string) {
  const order = await prisma.order.findUnique({
    where: { tranId },
    select: {
      tranId: true,
      status: true,
      paymentMethod: true,
      phone: true,
      city: true,
      subtotal: true,
      discount: true,
      deliveryFee: true,
      total: true,
      createdAt: true,
      paidAt: true,
      updatedAt: true,
      items: { select: { name: true, quantity: true, unitPrice: true } },
    },
  });
  if (!order || phoneKey(order.phone) !== phoneKey(phone)) return null;
  const { phone: _omit, ...safe } = order;
  void _omit;
  return safe;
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

  await markPaid(order, { valId: v.val_id, bankTranId: v.bank_tran_id ?? null, cardType: v.card_type ?? null });
  return { ok: true, orderId: order.id };
}

/** Flips PENDING -> PAID and takes stock. Only the first caller wins, so it is safe to call twice. */
async function markPaid(
  order: { id: string; items: Array<{ flavourId: number; quantity: number }> },
  payment: { valId: string; bankTranId: string | null; cardType: string | null },
) {
  await prisma.$transaction(async (tx) => {
    const flipped = await tx.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'PAID', ...payment, paidAt: new Date() },
    });
    if (flipped.count === 0) return;
    for (const i of order.items) {
      await tx.flavour.update({ where: { id: i.flavourId }, data: { stock: { decrement: i.quantity } } });
    }
  });
}

/**
 * Demo mode only (no SSLCommerz keys): completes a PENDING online order without a real payment.
 * The order is tagged "DEMO" so it can never be mistaken for real money in the admin.
 */
export async function confirmDemoPayment(orderId: string, wallet: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || order.paymentMethod !== 'ONLINE') return null;
  if (order.status !== 'PENDING') return order.status === 'CANCELLED' ? null : order.id;
  await markPaid(order, { valId: `DEMO-${order.tranId}`, bankTranId: null, cardType: `DEMO · ${wallet}` });
  return order.id;
}

export async function cancelPending(tranId: string) {
  const order = await prisma.order.findUnique({ where: { tranId } });
  if (!order) return null;
  await prisma.order.updateMany({ where: { id: order.id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
  return order.id;
}
