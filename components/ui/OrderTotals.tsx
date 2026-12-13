import { Gift, Truck } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { BUNDLE_MIN_QTY, BUNDLE_PERCENT, FREE_DELIVERY_FROM, type Quote } from '@/lib/pricing';
import { cn } from '@/lib/text';

/** Nudges toward the next offer: the multi-bag discount first, then free delivery. */
export function OfferNudge({ q, className }: { q: Quote; className?: string }) {
  if (q.bags === 0) return null;
  const toBundle = BUNDLE_MIN_QTY - q.bags;
  const toFree = FREE_DELIVERY_FROM - (q.subtotal - q.discount);

  let icon = <Gift size={16} aria-hidden />;
  let text: string;
  let progress: number;
  if (toBundle > 0) {
    text = `Add ${toBundle} more bag${toBundle > 1 ? 's' : ''} for ${BUNDLE_PERCENT}% off your whole order.`;
    progress = q.bags / BUNDLE_MIN_QTY;
  } else if (toFree > 0) {
    icon = <Truck size={16} aria-hidden />;
    text = `${BUNDLE_PERCENT}% off unlocked! ${formatBDT(toFree)} more for free delivery.`;
    progress = 1 - toFree / FREE_DELIVERY_FROM;
  } else {
    text = `${BUNDLE_PERCENT}% off and free delivery unlocked.`;
    progress = 1;
  }

  return (
    <div className={cn('rounded-2xl bg-white/[0.06] p-3.5', className)}>
      <p className="flex items-start gap-2 text-[13px] leading-snug text-white/85">
        <span className="mt-px text-[#FFC233]">{icon}</span>
        {text}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#FFC233] to-[#FF6A1F] transition-[width] duration-500"
          style={{ width: `${Math.max(6, Math.min(100, progress * 100))}%` }}
        />
      </div>
    </div>
  );
}

/** Subtotal / discount / delivery / total rows. `deliveryKnown` false shows "At checkout". */
export function TotalRows({ q, deliveryKnown = true, totalLabel = 'Total' }: { q: Quote; deliveryKnown?: boolean; totalLabel?: string }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-white/70">Subtotal</dt>
        <dd className="tabular-nums">{formatBDT(q.subtotal)}</dd>
      </div>
      {q.discount > 0 && (
        <div className="flex justify-between text-[#7CF0B5]">
          <dt>Mix &amp; match {BUNDLE_PERCENT}% off</dt>
          <dd className="tabular-nums">−{formatBDT(q.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-white/70">Delivery</dt>
        <dd className="tabular-nums">{!deliveryKnown ? <span className="text-white/60">At checkout</span> : q.delivery === 0 ? 'Free' : formatBDT(q.delivery)}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-white/10 pt-3 text-base">
        <dt className="font-semibold">{totalLabel}</dt>
        <dd className="font-display text-2xl tabular-nums">{formatBDT(deliveryKnown ? q.total : q.subtotal - q.discount)}</dd>
      </div>
    </dl>
  );
}
