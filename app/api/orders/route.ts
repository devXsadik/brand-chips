import { createOrder, OrderError } from '@/lib/orders.server';
import { error, json, zodError } from '@/lib/api';
import { clientIp, rateLimit } from '@/lib/rateLimit';
import { orderInput } from '@/lib/validation';

/**
 * Creates an order. The client sends only flavour ids, quantities and the payment method; prices come
 * from the database. Cash-on-delivery orders are confirmed (and stock reserved) right away.
 */
export async function POST(req: Request) {
  // COD orders reserve stock without payment, so cap how many one visitor can place.
  if (!rateLimit(`order:${clientIp(req)}`, 8, 60 * 60_000)) return error('Too many orders from this connection. Please try again later or contact us.', 429);
  const parsed = orderInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    const order = await createOrder(parsed.data);
    return json({ orderId: order.id, tranId: order.tranId, total: order.total, paymentMethod: order.paymentMethod }, 201);
  } catch (e) {
    if (e instanceof OrderError) return error(e.message, e.status);
    console.error('[orders] create failed', e);
    return error('We could not place your order. Please try again.', 500);
  }
}
