import 'server-only';
import { NextResponse } from 'next/server';
import { cancelPending, confirmPayment } from './orders.server';
import { SITE_URL } from './seo';

const site = () => SITE_URL;
const go = (path: string) => NextResponse.redirect(`${site()}${path}`, 303);

async function fields(req: Request) {
  const form = await req.formData().catch(() => null);
  const get = (k: string) => (typeof form?.get(k) === 'string' ? (form!.get(k) as string) : '');
  return { tranId: get('tran_id'), valId: get('val_id') };
}

/** SSLCommerz sends the customer's browser here (POST) after paying. Validate, never trust the form. */
export async function handleSuccess(req: Request) {
  const { tranId, valId } = await fields(req);
  if (!tranId || !valId) return go('/checkout/fail');
  const r = await confirmPayment(valId, tranId);
  return r.ok && r.orderId ? go(`/checkout/success?order=${encodeURIComponent(r.orderId)}`) : go('/checkout/fail');
}

export async function handleFailOrCancel(req: Request, page: 'fail' | 'cancel') {
  const { tranId } = await fields(req);
  // A real payment can never end up cancelled: confirmPayment only moves PENDING -> PAID.
  if (tranId) await cancelPending(tranId);
  return go(`/checkout/${page}`);
}
