import type { Metadata } from 'next';
import { CheckCircle2 } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatBDT } from '@/lib/format';
import { ButtonLink } from '@/components/ui/Button';
import ClearCart from '../ClearCart';

export const metadata: Metadata = { title: 'Order confirmed', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function SuccessPage({ searchParams }: { searchParams: { order?: string } }) {
  const order = searchParams.order
    ? await prisma.order.findUnique({ where: { id: searchParams.order }, include: { items: true } }).catch(() => null)
    : null;
  const ok = order && order.status !== 'PENDING' && order.status !== 'CANCELLED';
  const cod = order?.paymentMethod === 'COD';

  return (
    <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-4 pb-24 pt-28">
      {ok && <ClearCart />}
      <div className="w-full max-w-lg rounded-3xl bg-white/5 p-8 text-center">
        <CheckCircle2 size={48} className="mx-auto text-[#3FD99A]" aria-hidden />
        <h1 className="mt-4 font-display text-5xl uppercase">{ok ? (cod ? 'Order placed' : 'Order confirmed') : 'Payment received?'}</h1>
        {ok && order ? (
          <>
            <p className="mt-3 text-white/70">
              Thanks, {order.customerName.split(' ')[0]}!{' '}
              {cod
                ? `Keep ${formatBDT(order.total)} ready for the rider. We may call ${order.phone} to confirm.`
                : 'Your payment went through and your crunch is on its way.'}
            </p>
            <div className="mt-6 rounded-2xl border border-dashed border-white/20 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Your order number</p>
              <p className="mt-1 select-all font-mono text-lg tracking-wider">{order.tranId}</p>
              <p className="mt-1 text-xs text-white/50">Save it to track your order.</p>
            </div>
            <ul className="mt-6 space-y-2 border-t border-white/10 pt-4 text-left text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between">
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <span className="tabular-nums">{formatBDT(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
              {order.discount > 0 && (
                <li className="flex justify-between text-[#7CF0B5]">
                  <span>Mix &amp; match discount</span>
                  <span className="tabular-nums">−{formatBDT(order.discount)}</span>
                </li>
              )}
              <li className="flex justify-between text-white/70">
                <span>Delivery</span>
                <span className="tabular-nums">{order.deliveryFee === 0 ? 'Free' : formatBDT(order.deliveryFee)}</span>
              </li>
              <li className="flex justify-between border-t border-white/10 pt-3 font-semibold">
                <span>{cod ? 'Pay on delivery' : 'Total paid'}</span>
                <span className="tabular-nums">{formatBDT(order.total)}</span>
              </li>
            </ul>
          </>
        ) : (
          <p className="mt-3 text-white/70">We could not confirm this payment yet. If you were charged, contact us with your transaction ID.</p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {ok && order && (
            <ButtonLink href={`/track?order=${encodeURIComponent(order.tranId)}`} variant="glass">
              Track order
            </ButtonLink>
          )}
          <ButtonLink href="/">Back to the shop</ButtonLink>
        </div>
      </div>
    </main>
  );
}
