'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrderStatus, PaymentMethod } from '@prisma/client';

const LABEL: Record<string, string> = { SHIPPED: 'Mark as shipped', DELIVERED: 'Mark as delivered', CANCELLED: 'Cancel order' };
const COD_LABEL: Record<string, string> = { DELIVERED: 'Delivered, cash collected', CANCELLED: 'Cancel / returned' };

export default function OrderStatusControl({
  orderId,
  status,
  method,
  next,
}: {
  orderId: string;
  status: OrderStatus;
  method: PaymentMethod;
  next: OrderStatus[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [err, setErr] = useState('');

  async function set(s: OrderStatus) {
    if (s === 'CANCELLED' && !confirming) return setConfirming(true);
    setBusy(s);
    setErr('');
    const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: s }) });
    setBusy(null);
    setConfirming(false);
    if (!res.ok) return setErr((await res.json().catch(() => ({}))).error ?? 'Could not update the order.');
    router.refresh();
  }

  if (next.length === 0) return <p className="mt-3 text-sm text-white/50">No further changes for a {status.toLowerCase()} order.</p>;
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {next.map((s) => (
          <button
            key={s}
            type="button"
            disabled={!!busy}
            onClick={() => set(s)}
            className={
              s === 'CANCELLED'
                ? 'rounded-full border border-[#FF8A80]/40 px-4 py-2 text-sm text-[#FFB4AB] hover:bg-[#FF8A80]/10 disabled:opacity-50'
                : 'rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-white/90 disabled:opacity-50'
            }
          >
            {busy === s ? 'Saving…' : s === 'CANCELLED' && confirming ? 'Click again to cancel' : (method === 'COD' && COD_LABEL[s]) || LABEL[s] || s}
          </button>
        ))}
      </div>
      {status === 'PAID' && next.includes('CANCELLED') && (
        <p className="mt-3 text-xs text-white/40">Cancelling a paid order returns its stock. Refund the customer from the SSLCommerz merchant panel.</p>
      )}
      {method === 'COD' && status !== 'DELIVERED' && status !== 'CANCELLED' && (
        <p className="mt-3 text-xs text-white/40">Cash on delivery: stock is already reserved. Cancelling (or a refused parcel) returns it.</p>
      )}
      {status === 'PENDING' && <p className="mt-3 text-xs text-white/40">Pending orders become paid automatically once SSLCommerz confirms the payment.</p>}
      {err && <p role="alert" className="mt-3 text-sm text-[#FFB4AB]">{err}</p>}
    </div>
  );
}
