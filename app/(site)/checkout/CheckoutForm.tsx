'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Banknote, CreditCard, Lock, PackageCheck } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import type { PaymentMethodName } from '@/lib/validation';
import { cn } from '@/lib/text';
import { useCart } from '@/store/cart';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useCartLines } from '@/components/ui/CartLines';
import { OfferNudge, TotalRows } from '@/components/ui/OrderTotals';

type Fields = { customerName: string; phone: string; email: string; address: string; city: string; note: string };
const EMPTY: Fields = { customerName: '', phone: '', email: '', address: '', city: '', note: '' };

const INPUTS: Array<{ name: keyof Fields; label: string; type?: string; autoComplete: string; wide?: boolean; placeholder?: string }> = [
  { name: 'customerName', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel', placeholder: '01XXXXXXXXX' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', wide: true },
  { name: 'address', label: 'Delivery address', autoComplete: 'street-address', wide: true, placeholder: 'House, road, area' },
  { name: 'city', label: 'City / district', autoComplete: 'address-level2' },
];

const METHODS: Array<{ id: PaymentMethodName; title: string; text: string; icon: typeof Banknote }> = [
  { id: 'COD', title: 'Cash on delivery', text: 'Pay the rider in cash when your bag arrives.', icon: Banknote },
  { id: 'ONLINE', title: 'Pay online', text: 'bKash, Nagad, Rocket or card, secured by SSLCommerz.', icon: CreditCard },
];

export default function CheckoutForm() {
  const { lines, quote: q } = useCartLines();
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [f, setF] = useState<Fields>(EMPTY);
  const [method, setMethod] = useState<PaymentMethodName>('COD');
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setMounted(true), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, paymentMethod: method, customer: { ...f, note: f.note || undefined } }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Zod errors for nested `customer.*` fields come back keyed by field name.
        setErrors(data.fields ?? {});
        setFormError(data.error ?? 'Something went wrong.');
        return;
      }
      if (data.paymentMethod === 'COD') {
        // Confirmed already; the success page clears the bag.
        window.location.assign(`/checkout/success?order=${encodeURIComponent(data.orderId)}`);
        return;
      }
      const pay = await fetch('/api/payment/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.orderId }),
      });
      const p = await pay.json();
      if (!pay.ok || !p.url) {
        setFormError(p.error ?? 'Could not start the payment. You can choose cash on delivery instead.');
        return;
      }
      window.location.assign(p.url);
    } catch {
      setFormError('Network error. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) return <div className="mx-auto h-64 max-w-[1100px] animate-pulse rounded-3xl bg-white/5" aria-hidden />;
  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1100px]">
        <h1 className="font-display text-[clamp(48px,8vw,104px)] uppercase leading-[0.9]">Checkout</h1>
        <p className="mt-6 text-white/70">Your bag is empty.</p>
        <ButtonLink href="/#flavours" className="mt-4">
          Browse flavours
        </ButtonLink>
      </div>
    );
  }

  const field =
    'mt-1.5 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-white/60 focus:outline-none';
  const cod = method === 'COD';

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-[clamp(48px,8vw,104px)] uppercase leading-[0.9]">Checkout</h1>
      <form onSubmit={submit} noValidate className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <fieldset className="grid gap-4 rounded-3xl bg-white/5 p-6 sm:grid-cols-2 md:p-8">
            <legend className="float-left mb-2 w-full font-display text-2xl uppercase sm:col-span-2">1 · Delivery details</legend>
            {INPUTS.map((i) => (
              <label key={i.name} className={i.wide ? 'sm:col-span-2' : ''}>
                <span className="text-sm font-medium text-white/80">{i.label}</span>
                <input
                  name={i.name}
                  type={i.type ?? 'text'}
                  autoComplete={i.autoComplete}
                  placeholder={i.placeholder}
                  value={f[i.name]}
                  onChange={(e) => setF({ ...f, [i.name]: e.target.value })}
                  aria-invalid={!!errors[i.name]}
                  aria-describedby={errors[i.name] ? `${i.name}-err` : undefined}
                  className={field}
                  required
                />
                {errors[i.name] && (
                  <span id={`${i.name}-err`} className="mt-1 block text-xs text-[#FF8A80]">
                    {errors[i.name]}
                  </span>
                )}
              </label>
            ))}
            <label className="sm:col-span-2">
              <span className="text-sm font-medium text-white/80">Note for the rider (optional)</span>
              <textarea name="note" rows={3} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className={field} />
            </label>
          </fieldset>

          <fieldset className="rounded-3xl bg-white/5 p-6 md:p-8">
            <legend className="mb-4 font-display text-2xl uppercase">2 · Payment</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {METHODS.map((m) => {
                const on = method === m.id;
                return (
                  <label
                    key={m.id}
                    className={cn(
                      'relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors',
                      on ? 'border-white bg-white/10' : 'border-white/15 hover:border-white/40',
                    )}
                  >
                    <input type="radio" name="payment" value={m.id} checked={on} onChange={() => setMethod(m.id)} className="peer sr-only" />
                    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', on ? 'bg-white text-neutral-900' : 'bg-white/10')}>
                      <m.icon size={19} aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold">{m.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-white/60">{m.text}</span>
                    </span>
                    <span
                      aria-hidden
                      className={cn('absolute right-4 top-4 h-4 w-4 rounded-full border-2', on ? 'border-white bg-white shadow-[inset_0_0_0_3px_#1a1a1a]' : 'border-white/30')}
                    />
                    <span className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white" />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <aside aria-label="Order summary" className="h-fit rounded-3xl bg-white/5 p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl uppercase">Your order</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.flavour.id} className="flex justify-between gap-3">
                <span className="text-white/80">
                  {l.flavour.name} <span className="text-white/50">× {l.qty}</span>
                </span>
                <span className="tabular-nums">{formatBDT(l.total)}</span>
              </li>
            ))}
          </ul>
          <OfferNudge q={q} className="mt-4" />
          <div className="mt-4 border-t border-white/10 pt-4">
            <TotalRows q={q} totalLabel={cod ? 'Pay on delivery' : 'Total'} />
          </div>
          {formError && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FF3B2F]/15 px-4 py-3 text-sm text-[#FFB4AB]">
              {formError}
            </p>
          )}
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>
            {cod ? <PackageCheck size={17} aria-hidden /> : <Lock size={16} aria-hidden />}
            {busy ? (cod ? 'Placing order…' : 'Starting payment…') : cod ? `Place order · ${formatBDT(q.total)}` : `Pay ${formatBDT(q.total)}`}
          </Button>
          <p className="mt-3 text-center text-xs text-white/50">
            {cod ? 'No payment now. We may call to confirm your order.' : 'Secure payment by SSLCommerz: bKash, Nagad, Rocket and cards.'}
          </p>
        </aside>
      </form>
    </div>
  );
}
