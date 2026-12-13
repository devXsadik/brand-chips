import type { OrderStatus } from '@prisma/client';
import { cn } from '@/lib/text';

const TONES: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-400/15 text-amber-300',
  PAID: 'bg-emerald-400/15 text-emerald-300',
  SHIPPED: 'bg-sky-400/15 text-sky-300',
  DELIVERED: 'bg-violet-400/15 text-violet-300',
  CANCELLED: 'bg-white/10 text-white/50',
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider', TONES[status])}>{status.toLowerCase()}</span>;
}
