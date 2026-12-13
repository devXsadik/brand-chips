'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { deliveryFor, FREE_DELIVERY_FROM } from '@/lib/pricing';
import { useCart } from '@/store/cart';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useCartLines } from '@/components/ui/CartLines';

type Fields = { customerName: string; phone: string; email: string; address: string; city: string; note: string };
const EMPTY: Fields = { customerName: '', phone: '', email: '', address: '', city: '', note: '' };

const INPUTS: Array<{ name: keyof Fields; label: string; type?: string; autoComplete: string; wide?: boolean }> = [
  { name: 'customerName', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', wide: true },
  { name: 'address', label: 'Delivery address', autoComplete: 'street-address', wide: true },
  { name: 'city', label: 'City / district', autoComplete: 'address-level2' },
];

export default function CheckoutForm() {
  const { lines, subtotal } = useCartLines();
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setMounted(true), []);

  // Display only: the server recalculates everything when the order is created.
  const delivery = deliveryFor(subtotal);
  const total = subtotal + delivery;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, customer: { ...f, note: f.note || undefined } }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Zod errors for nested `customer.*` fields come back keyed by field name.
        setErrors(data.fields ?? {});
        setFormError(data.error ?? 'Something went wrong.');
        return;
      }
      const pay = await fetch('/api/payment/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.orderId }),
      });
      const p = await pay.json();
      if (!pay.ok || !p.url) {
        setFormError(p.error ?? 'Could not start the payment.');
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

  const field = 'mt-1.5 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-white/60 focus:outline-none';

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-[clamp(48px,8vw,104px)] uppercase leading-[0.9]">Checkout</h1>
      <form onSubmit={submit} noValidate className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <fieldset className="grid gap-4 rounded-3xl bg-white/5 p-6 sm:grid-cols-2 md:p-8">
          <legend className="sr-only">Delivery details</legend>
          {INPUTS.map((i) => (
            <label key={i.name} className={i.wide ? 'sm:col-span-2' : ''}>
              <span className="text-sm font-medium text-white/80">{i.label}</span>
              <input
                name={i.name}
                type={i.type ?? 'text'}
                autoComplete={i.autoComplete}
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
          <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/70">Subtotal</dt>
              <dd className="tabular-nums">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/70">Delivery</dt>
              <dd className="tabular-nums">{delivery === 0 ? 'Free' : formatBDT(delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-2xl tabular-nums">{formatBDT(total)}</dd>
            </div>
          </dl>
          {delivery > 0 && <p className="mt-2 text-xs text-white/50">Free delivery on orders of {formatBDT(FREE_DELIVERY_FROM)} or more.</p>}
          {formError && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FF3B2F]/15 px-4 py-3 text-sm text-[#FFB4AB]">
              {formError}
            </p>
          )}
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>
            <Lock size={16} aria-hidden />
            {busy ? 'Starting payment…' : `Pay ${formatBDT(total)}`}
          </Button>
          <p className="mt-3 text-center text-xs text-white/50">Secure payment by SSLCommerz: bKash, Nagad, Rocket and cards.</p>
        </aside>
      </form>
    </div>
  );
}
