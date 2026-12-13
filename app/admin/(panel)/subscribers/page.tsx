import { Download } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/datetime';
import PageHeader from '@/components/admin/PageHeader';

export const metadata = { title: 'Subscribers' };
export const dynamic = 'force-dynamic';

export default async function SubscribersPage() {
  const [count, rows] = await Promise.all([prisma.subscriber.count(), prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })]);
  return (
    <>
      <PageHeader title="Subscribers">
        {count > 0 && (
          <a href="/api/admin/subscribers" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-white/90">
            <Download size={15} aria-hidden /> Export CSV
          </a>
        )}
      </PageHeader>
      <p className="-mt-4 mb-6 text-sm text-white/50">
        {count.toLocaleString()} people signed up for new-flavour news from the footer form.
        {count > 200 && ' Showing the latest 200; the CSV has everyone.'}
      </p>
      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white/5 p-8 text-center text-white/60">No subscribers yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white/5">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-white/50">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                <th scope="col" className="px-5 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3">{r.email}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-white/60">{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
