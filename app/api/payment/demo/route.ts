import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cancelPending, confirmDemoPayment } from '@/lib/orders.server';
import { DEMO_WALLETS, demoPayments } from '@/lib/demoPay';

const go = (req: Request, path: string) => NextResponse.redirect(new URL(path, req.url), 303);

/** The demo payment page posts here. Does nothing unless demo payments are on. */
export async function POST(req: Request) {
  if (!demoPayments()) return new NextResponse('Not found', { status: 404 });
  const form = await req.formData().catch(() => null);
  const orderId = String(form?.get('order') ?? '').slice(0, 40);
  const action = String(form?.get('action') ?? '');
  const walletIn = String(form?.get('wallet') ?? '');
  const wallet = (DEMO_WALLETS as readonly string[]).includes(walletIn) ? walletIn : 'bKash';
  if (!orderId) return go(req, '/checkout/fail');

  if (action === 'pay') {
    const id = await confirmDemoPayment(orderId, wallet);
    return go(req, id ? `/checkout/success?order=${encodeURIComponent(id)}` : '/checkout/fail');
  }
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { tranId: true } });
  if (order) await cancelPending(order.tranId);
  return go(req, action === 'fail' ? '/checkout/fail' : '/checkout/cancel');
}
