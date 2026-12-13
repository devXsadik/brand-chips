import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { error, json, zodError } from '@/lib/api';
import { initSession, sslczConfigured } from '@/lib/sslcommerz';
import { demoPayments } from '@/lib/demoPay';

const body = z.object({ orderId: z.string().min(10).max(40) });

/** Starts an SSLCommerz checkout for a PENDING order, using the total stored on the server. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const demo = demoPayments();
  if (!demo && !sslczConfigured()) return error('Online payment is not set up yet (missing SSLCommerz credentials).', 503);

  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId }, include: { items: true } });
  if (!order) return error('Order not found', 404);
  if (order.status !== 'PENDING') return error('This order is no longer awaiting payment.', 409);
  if (demo) return json({ url: `/checkout/demo-pay?order=${encodeURIComponent(order.id)}`, demo: true });

  try {
    const url = await initSession({
      id: order.id,
      tranId: order.tranId,
      total: order.total,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
      productName: order.items.map((i) => `${i.name} x${i.quantity}`).join(', '),
    });
    return json({ url });
  } catch (e) {
    console.error('[payment] init failed', e);
    return error('The payment gateway is not responding. Please try again in a moment.', 502);
  }
}
