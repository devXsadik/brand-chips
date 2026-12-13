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
  const paid = order && order.status !== 'PENDING' && order.status !== 'CANCELLED';

  return (
    <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-4 pb-24 pt-28">
      {paid && <ClearCart />}
      <div className="w-full max-w-lg rounded-3xl bg-white/5 p-8 text-center">
        <CheckCircle2 size={48} className="mx-auto text-[#3FD99A]" aria-hidden />
        <h1 className="mt-4 font-display text-5xl uppercase">{paid ? 'Order confirmed' : 'Payment received?'}</h1>
        {paid && order ? (
          <>
            <p className="mt-3 text-white/70">
              Thanks, {order.customerName.split(' ')[0]}! Your payment went through and your crunch is on its way.
            </p>
            <ul className="mt-6 space-y-2 border-t border-white/10 pt-4 text-left text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between">
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <span className="tabular-nums">{formatBDT(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-white/10 pt-3 font-semibold">
                <span>Total paid</span>
                <span className="tabular-nums">{formatBDT(order.total)}</span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-white/50">Order reference: {order.tranId}</p>
          </>
        ) : (
          <p className="mt-3 text-white/70">We could not confirm this payment yet. If you were charged, contact us with your transaction ID.</p>
        )}
        <ButtonLink href="/" className="mt-8">
          Back to the shop
        </ButtonLink>
      </div>
    </main>
  );
}
