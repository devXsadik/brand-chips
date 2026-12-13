import Link from 'next/link';
import type { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { formatBDT } from '@/lib/format';
import { formatDate } from '@/lib/datetime';
import { cn } from '@/lib/text';
import { ORDER_STATUSES } from '@/lib/validation';
import PageHeader from '@/components/admin/PageHeader';
import StatusBadge from '@/components/admin/StatusBadge';

const PAGE = 25;

export default async function OrdersPage({ searchParams }: { searchParams: { status?: string; page?: string } }) {
  const status = ORDER_STATUSES.includes(searchParams.status as OrderStatus) ? (searchParams.status as OrderStatus) : undefined;
  const page = Math.max(1, Number(searchParams.page) || 1);
  const where = status ? { status } : {};
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * PAGE, take: PAGE, include: { _count: { select: { items: true } } } }),
    prisma.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (s?: string, p = 1) => `/admin/orders?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <PageHeader title="Orders" />
      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? 'all'}
            href={href(s)}
            aria-current={s === status ? 'page' : undefined}
            className={cn('rounded-full px-4 py-1.5 text-sm capitalize', s === status ? 'bg-white text-neutral-900' : 'bg-white/5 text-white/70 hover:bg-white/10')}
          >
            {s ? s.toLowerCase() : 'All'}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-2xl bg-white/5">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Reference</th>
              <th scope="col" className="px-5 py-3 font-semibold">Date</th>
              <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
              <th scope="col" className="px-5 py-3 font-semibold">Items</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Total</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-white/50">
                  No orders{status ? ` with status ${status.toLowerCase()}` : ''} yet.
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-white/5">
                <td className="px-5 py-3 font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="underline-offset-4 hover:underline">
                    {o.tranId}
                  </Link>
                </td>
                <td className="px-5 py-3 text-white/70">{formatDate(o.createdAt)}</td>
                <td className="px-5 py-3">
                  {o.customerName}
                  <span className="block text-xs text-white/40">{o.city}</span>
                </td>
                <td className="px-5 py-3 text-white/70">{o._count.items}</td>
                <td className="px-5 py-3 text-right tabular-nums">{formatBDT(o.total)}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={o.status} cod={o.paymentMethod === 'COD'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center gap-3 text-sm">
          {page > 1 && <Link href={href(status, page - 1)} className="rounded-full bg-white/5 px-4 py-1.5 hover:bg-white/10">Previous</Link>}
          <span className="text-white/50">Page {page} of {pages}</span>
          {page < pages && <Link href={href(status, page + 1)} className="rounded-full bg-white/5 px-4 py-1.5 hover:bg-white/10">Next</Link>}
        </nav>
      )}
    </>
  );
}
