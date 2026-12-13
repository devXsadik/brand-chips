import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatBDT } from '@/lib/format';
import { formatDate } from '@/lib/datetime';
import { allowedTransitions } from '@/lib/validation';
import PageHeader from '@/components/admin/PageHeader';
import StatusBadge from '@/components/admin/StatusBadge';
import OrderStatusControl from '@/components/admin/OrderStatusControl';

export default async function OrderPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
  if (!order) notFound();

  const info = [
    ['Name', order.customerName],
    ['Phone', order.phone],
    ['Email', order.email],
    ['Address', `${order.address}, ${order.city}`],
    ...(order.note ? [['Note', order.note]] : []),
  ];
  const payment = [
    ['Payment', order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online (SSLCommerz)'],
    ['Order number', order.tranId],
    [order.paymentMethod === 'COD' ? 'Cash collected' : 'Paid at', order.paidAt ? formatDate(order.paidAt) : '—'],
    ['Method', order.cardType ?? '—'],
    ['Bank transaction', order.bankTranId ?? '—'],
    ['Validation ID', order.valId ?? '—'],
  ];

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
        <ArrowLeft size={15} aria-hidden /> All orders
      </Link>
      <PageHeader title={`Order ${order.tranId}`}>
        <StatusBadge status={order.status} cod={order.paymentMethod === 'COD'} />
      </PageHeader>
      <p className="-mt-6 mb-8 text-sm text-white/50">Placed {formatDate(order.createdAt)}</p>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="items" className="rounded-2xl bg-white/5 p-5">
          <h2 id="items" className="font-semibold">Items</h2>
          <table className="mt-4 w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-white/50">
              <tr>
                <th scope="col" className="pb-2 font-semibold">Flavour</th>
                <th scope="col" className="pb-2 text-right font-semibold">Price</th>
                <th scope="col" className="pb-2 text-right font-semibold">Qty</th>
                <th scope="col" className="pb-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td className="py-2.5">{i.name}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatBDT(i.unitPrice)}</td>
                  <td className="py-2.5 text-right tabular-nums">{i.quantity}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatBDT(i.unitPrice * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="text-sm">
              <tr className="border-t border-white/10"><td colSpan={3} className="pt-3 text-white/60">Subtotal</td><td className="pt-3 text-right tabular-nums">{formatBDT(order.subtotal)}</td></tr>
              {order.discount > 0 && <tr><td colSpan={3} className="pt-1 text-white/60">Multi-bag discount</td><td className="pt-1 text-right tabular-nums">−{formatBDT(order.discount)}</td></tr>}
              <tr><td colSpan={3} className="py-1 text-white/60">Delivery</td><td className="py-1 text-right tabular-nums">{formatBDT(order.deliveryFee)}</td></tr>
              <tr className="font-semibold"><td colSpan={3}>Total</td><td className="text-right tabular-nums">{formatBDT(order.total)}</td></tr>
            </tfoot>
          </table>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="status" className="rounded-2xl bg-white/5 p-5">
            <h2 id="status" className="font-semibold">Status</h2>
            <OrderStatusControl orderId={order.id} status={order.status} method={order.paymentMethod} next={allowedTransitions(order.status, order.paymentMethod)} />
          </section>
          {[['Customer', info], ['Payment', payment]].map(([title, rows]) => (
            <section key={title as string} className="rounded-2xl bg-white/5 p-5">
              <h2 className="font-semibold">{title as string}</h2>
              <dl className="mt-3 space-y-2 text-sm">
                {(rows as string[][]).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[120px_1fr] gap-3">
                    <dt className="text-white/50">{k}</dt>
                    <dd className="break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
