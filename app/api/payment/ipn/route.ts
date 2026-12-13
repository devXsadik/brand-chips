import { confirmPayment } from '@/lib/orders.server';
import { json } from '@/lib/api';

/**
 * Server-to-server notification from SSLCommerz. Re-validated with SSLCommerz before anything changes.
 * Needs a public URL (it cannot reach localhost); the success redirect covers local testing.
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const tranId = String(form?.get('tran_id') ?? '');
  const valId = String(form?.get('val_id') ?? '');
  const status = String(form?.get('status') ?? '');
  if (!tranId || !valId || (status !== 'VALID' && status !== 'VALIDATED')) return json({ received: true });
  const r = await confirmPayment(valId, tranId);
  return json({ received: true, ok: r.ok });
}
