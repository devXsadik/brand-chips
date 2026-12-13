import { prisma } from '@/lib/prisma';
import { denyUnlessAdmin } from '@/lib/api';

/** CSV export of newsletter subscribers. Admin only. */
export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: 'asc' } });
  // Quote every cell; prefix a quote to anything a spreadsheet could run as a formula.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = ['email,joined', ...rows.map((r) => `${cell(r.email)},${cell(r.createdAt.toISOString())}`)].join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="cruncho-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
