import { error, json, zodError } from '@/lib/api';
import { trackOrder } from '@/lib/orders.server';
import { clientIp, rateLimit } from '@/lib/rateLimit';
import { trackInput } from '@/lib/validation';

/** Public order status lookup. Needs the order number and the phone number used on the order. */
export async function POST(req: Request) {
  if (!rateLimit(`track:${clientIp(req)}`, 10, 10 * 60_000)) return error('Too many lookups. Please wait a few minutes and try again.', 429);
  const parsed = trackInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    const order = await trackOrder(parsed.data.order, parsed.data.phone);
    // Same message whether the number or the phone is wrong, so it can't be used to probe order numbers.
    if (!order) return error('We could not find an order with that number and phone. Please check both.', 404);
    return json({ order });
  } catch (e) {
    console.error('[track] lookup failed', e);
    return error('Tracking is unavailable right now. Please try again shortly.', 503);
  }
}
