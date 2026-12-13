import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { formatBDT } from '@/lib/format';
import { formatDate } from '@/lib/datetime';
import { LOW_STOCK_THRESHOLD } from '@/lib/pricing';
import PageHeader from '@/components/admin/PageHeader';
import StatusBadge from '@/components/admin/StatusBadge';

// Money actually received: online orders once paid, cash orders once delivered (cash collected).
const RECEIVED: Prisma.OrderWhereInput = {
  OR: [
    { paymentMethod: 'ONLINE', status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] } },
    { paymentMethod: 'COD', status: 'DELIVERED' },
  ],
};

// Paid online or COD confirmed — waiting for dispatch.
const READY_TO_SHIP: Prisma.OrderWhereInput = {
  status: { in: ['PAID', 'CONFIRMED'] },
};

export default async function Dashboard() {
  const [totalOrders, paidAgg, pending, toShip, lowStock, recent] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ where: RECEIVED, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: READY_TO_SHIP }),
    prisma.flavour.findMany({ where: { active: true, stock: { lt: LOW_STOCK_THRESHOLD } }, orderBy: { stock: 'asc' } }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
  ]);

  const cards = [
    { label: 'Total orders', value: totalOrders.toLocaleString() },
    { label: 'Revenue received', value: formatBDT(paidAgg._sum.total ?? 0), hint: `${paidAgg._count} orders paid or cash collected` },
    { label: 'Ready to ship', value: toShip.toLocaleString(), hint: 'Paid or cash on delivery, not shipped' },
    { label: 'Awaiting payment', value: pending.toLocaleString() },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white/5 p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-white/50">{c.label}</dt>
            <dd className="mt-2 font-display text-4xl">{c.value}</dd>
            {c.hint && <dd className="mt-1 text-xs text-white/40">{c.hint}</dd>}
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="low-stock" className="rounded-2xl bg-white/5 p-5">
          <h2 id="low-stock" className="flex items-center gap-2 font-semibold">
            <AlertTriangle size={18} className="text-amber-300" aria-hidden /> Low stock
            <span className="text-xs font-normal text-white/40">under {LOW_STOCK_THRESHOLD} bags</span>
          </h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-white/50">All active flavours are well stocked.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {lowStock.map((f) => (
                <li key={f.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="flex items-center gap-3">
                    <span className="size-3 rounded-full" style={{ background: f.bgTo }} aria-hidden />
                    <Link href={`/admin/flavours/${f.id}`} className="hover:underline">
                      {f.name}
                    </Link>
                  </span>
                  <span className={f.stock === 0 ? 'font-semibold text-[#FF8A80]' : 'text-amber-300'}>
                    {f.stock === 0 ? 'Out of stock' : `${f.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent" className="rounded-2xl bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <h2 id="recent" className="font-semibold">
              Recent orders
            </h2>
            <Link href="/admin/orders" className="text-sm text-white/60 hover:text-white">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-white/50">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-white">
                    <span className="min-w-0">
                      <span className="block truncate">{o.customerName}</span>
                      <span className="text-xs text-white/40">{formatDate(o.createdAt)}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="tabular-nums">{formatBDT(o.total)}</span>
                      <StatusBadge status={o.status} cod={o.paymentMethod === 'COD'} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
