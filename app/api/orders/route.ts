import { createOrder, OrderError } from '@/lib/orders.server';
import { error, json, zodError } from '@/lib/api';
import { orderInput } from '@/lib/validation';

/** Creates a PENDING order. The client sends only flavour ids and quantities; prices come from the database. */
export async function POST(req: Request) {
  const parsed = orderInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    const order = await createOrder(parsed.data);
    return json({ orderId: order.id, total: order.total }, 201);
  } catch (e) {
    if (e instanceof OrderError) return error(e.message, e.status);
    console.error('[orders] create failed', e);
    return error('We could not place your order. Please try again.', 500);
  }
}
