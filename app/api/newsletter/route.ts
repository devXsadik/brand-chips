import { prisma } from '@/lib/prisma';
import { error, json, zodError } from '@/lib/api';
import { clientIp, rateLimit } from '@/lib/rateLimit';
import { newsletterInput } from '@/lib/validation';

export async function POST(req: Request) {
  if (!rateLimit(`news:${clientIp(req)}`, 5, 10 * 60_000)) return error('Too many attempts. Please try again later.', 429);
  const parsed = newsletterInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  try {
    // Already subscribed is fine: same answer, so the form can't reveal who is on the list.
    await prisma.subscriber.upsert({ where: { email: parsed.data.email }, update: {}, create: { email: parsed.data.email } });
    return json({ ok: true }, 201);
  } catch (e) {
    console.error('[newsletter] save failed', e);
    return error('Could not subscribe right now. Please try again.', 503);
  }
}
