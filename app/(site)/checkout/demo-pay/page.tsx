import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FlaskConical, ShieldCheck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatBDT } from '@/lib/format';
import { DEMO_WALLETS, demoPayments } from '@/lib/demoPay';

export const metadata: Metadata = { title: 'Demo payment', robots: { index: false } };
export const dynamic = 'force-dynamic';

const WALLET_TONE: Record<string, string> = {
  bKash: 'peer-checked:border-[#E2136E] peer-checked:bg-[#E2136E]/15',
  Nagad: 'peer-checked:border-[#F7941D] peer-checked:bg-[#F7941D]/15',
  Rocket: 'peer-checked:border-[#8C3494] peer-checked:bg-[#8C3494]/20',
  Card: 'peer-checked:border-white peer-checked:bg-white/10',
};

/** Stand-in for the SSLCommerz gateway while no keys are set. No money moves and nothing is collected. */
export default async function DemoPayPage({ searchParams }: { searchParams: { order?: string } }) {
  if (!demoPayments() || !searchParams.order) notFound();
  const order = await prisma.order
    .findUnique({ where: { id: searchParams.order }, include: { items: true } })
    .catch(() => null);
  if (!order || order.paymentMethod !== 'ONLINE') notFound();
  const open = order.status === 'PENDING';

  return (
    <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-4 pb-24 pt-28">
      <div className="w-full max-w-md">
        <p className="mb-4 flex items-center justify-center gap-2 rounded-full border border-[#FFC233]/40 bg-[#FFC233]/10 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD873]">
          <FlaskConical size={15} aria-hidden /> Demo payment · no real money
        </p>
        <div className="rounded-3xl bg-white/5 p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">Order {order.tranId}</p>
          <p className="mt-2 font-display text-6xl tabular-nums">{formatBDT(order.total)}</p>
          <p className="mt-1 text-sm text-white/60">
            {order.items.reduce((n, i) => n + i.quantity, 0)} bags · {order.customerName}
          </p>

          {open ? (
            <form action="/api/payment/demo" method="post" className="mt-7">
              <input type="hidden" name="order" value={order.id} />
              <fieldset>
                <legend className="text-sm font-medium text-white/80">Pay with</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {DEMO_WALLETS.map((w, i) => (
                    <label key={w} className="cursor-pointer">
                      <input type="radio" name="wallet" value={w} defaultChecked={i === 0} className="peer sr-only" />
                      <span
                        className={`block rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-semibold transition-colors hover:border-white/40 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-white ${WALLET_TONE[w]}`}
                      >
                        {w}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button
                type="submit"
                name="action"
                value="pay"
                className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3FD99A] text-base font-semibold text-neutral-900 transition-transform hover:scale-[1.02]"
              >
                <ShieldCheck size={18} aria-hidden /> Pay {formatBDT(order.total)}
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="submit" name="action" value="fail" className="h-11 rounded-full border border-white/15 text-sm text-white/70 hover:border-white/40 hover:text-white">
                  Simulate failure
                </button>
                <button type="submit" name="action" value="cancel" className="h-11 rounded-full border border-white/15 text-sm text-white/70 hover:border-white/40 hover:text-white">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-6 text-white/70">This order is already {order.status.toLowerCase()}.</p>
          )}
        </div>
        <p className="mt-4 text-center text-xs leading-relaxed text-white/45">
          This page stands in for SSLCommerz because no payment keys are set. Add SSLCZ_STORE_ID and SSLCZ_STORE_PASSWD to
          use the real gateway.
        </p>
      </div>
    </main>
  );
}
