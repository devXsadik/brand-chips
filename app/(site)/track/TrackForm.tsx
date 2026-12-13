'use client';
import { useState, type FormEvent } from 'react';
import { Check, Search, X } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { cn } from '@/lib/text';
import { Button } from '@/components/ui/Button';

type Status = 'PENDING' | 'CONFIRMED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
type Tracked = {
  tranId: string;
  status: Status;
  paymentMethod: 'ONLINE' | 'COD';
  city: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: Array<{ name: string; quantity: number; unitPrice: number }>;
};

const date = (s: string) => new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' });

function steps(o: Tracked) {
  const cod = o.paymentMethod === 'COD';
  const list = [
    { key: 'placed', label: 'Order placed', hint: date(o.createdAt) },
    { key: 'ok', label: cod ? 'Confirmed' : 'Payment received', hint: cod ? 'Cash on delivery' : 'Paid online' },
    { key: 'SHIPPED', label: 'On the way', hint: `Out for delivery to ${o.city}` },
    { key: 'DELIVERED', label: 'Delivered', hint: cod ? 'Paid in cash' : 'Enjoy the crunch' },
  ];
  const reached = { PENDING: 0, CONFIRMED: 1, PAID: 1, SHIPPED: 2, DELIVERED: 3, CANCELLED: -1 }[o.status];
  return { list, reached };
}

export default function TrackForm({ initialOrder }: { initialOrder: string }) {
  const [order, setOrder] = useState(initialOrder);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Tracked | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setFields({});
    try {
      const res = await fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order, phone }) });
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setFields(data.fields ?? {});
        setErr(data.error ?? 'Something went wrong.');
        return;
      }
      setResult(data.order);
    } catch {
      setErr('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const input = 'mt-1.5 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-white/60 focus:outline-none';

  return (
    <>
      <form onSubmit={submit} noValidate className="mt-10 grid gap-4 rounded-3xl bg-white/5 p-6 sm:grid-cols-[1.3fr_1fr_auto] sm:items-end md:p-8">
        <label>
          <span className="text-sm font-medium text-white/80">Order number</span>
          <input
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="CR…"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={!!fields.order}
            className={cn(input, 'font-mono uppercase tracking-wider')}
          />
        </label>
        <label>
          <span className="text-sm font-medium text-white/80">Mobile number</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!fields.phone} className={input} />
        </label>
        <Button type="submit" size="lg" disabled={busy} className="h-[50px]">
          <Search size={17} aria-hidden />
          {busy ? 'Checking…' : 'Track'}
        </Button>
        {err && (
          <p role="alert" className="text-sm text-[#FFB4AB] sm:col-span-3">
            {err}
          </p>
        )}
      </form>

      {result && <Result o={result} />}
    </>
  );
}

function Result({ o }: { o: Tracked }) {
  const { list, reached } = steps(o);
  const cancelled = o.status === 'CANCELLED';
  return (
    <section aria-live="polite" className="mt-8 rounded-3xl bg-white/5 p-6 md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-mono text-lg tracking-wider">{o.tranId}</h2>
        <p className="text-sm text-white/50">Updated {date(o.updatedAt)}</p>
      </div>

      {cancelled ? (
        <p className="mt-6 flex items-center gap-3 rounded-2xl bg-white/5 p-4 text-white/80">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
            <X size={18} aria-hidden />
          </span>
          This order was cancelled. If you think that&apos;s a mistake, contact us with your order number.
        </p>
      ) : (
        <ol className="mt-8 grid gap-6 sm:grid-cols-4 sm:gap-0">
          {list.map((s, i) => {
            const done = i <= reached;
            const current = i === reached + 1 || (i === reached && i === list.length - 1);
            return (
              <li key={s.key} className="relative flex gap-4 sm:flex-col sm:gap-3 sm:pr-4" aria-current={i === reached ? 'step' : undefined}>
                {i < list.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute left-[15px] top-9 h-[calc(100%-12px)] w-0.5 sm:left-9 sm:top-[15px] sm:h-0.5 sm:w-[calc(100%-44px)]',
                      i < reached ? 'bg-[#3FD99A]' : 'bg-white/10',
                    )}
                  />
                )}
                <span
                  className={cn(
                    'relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold',
                    done ? 'border-[#3FD99A] bg-[#3FD99A] text-neutral-900' : current ? 'border-white text-white' : 'border-white/20 text-white/40',
                  )}
                >
                  {done ? <Check size={15} strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span>
                  <span className={cn('block font-semibold', !done && 'text-white/60')}>{s.label}</span>
                  <span className="mt-0.5 block text-xs text-white/45">{done || current ? s.hint : ' '}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      {o.status === 'PENDING' && <p className="mt-6 text-sm text-white/60">We&apos;re waiting for the online payment to go through.</p>}

      <ul className="mt-8 space-y-2 border-t border-white/10 pt-5 text-sm">
        {o.items.map((i) => (
          <li key={i.name} className="flex justify-between">
            <span className="text-white/80">
              {i.name} <span className="text-white/45">× {i.quantity}</span>
            </span>
            <span className="tabular-nums">{formatBDT(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
        {o.discount > 0 && (
          <li className="flex justify-between text-[#7CF0B5]">
            <span>Mix &amp; match discount</span>
            <span className="tabular-nums">−{formatBDT(o.discount)}</span>
          </li>
        )}
        <li className="flex justify-between text-white/70">
          <span>Delivery</span>
          <span className="tabular-nums">{o.deliveryFee === 0 ? 'Free' : formatBDT(o.deliveryFee)}</span>
        </li>
        <li className="flex justify-between border-t border-white/10 pt-3 font-semibold">
          <span>{o.paymentMethod === 'COD' && o.status !== 'DELIVERED' ? 'To pay on delivery' : 'Total'}</span>
          <span className="tabular-nums">{formatBDT(o.total)}</span>
        </li>
      </ul>
    </section>
  );
}
