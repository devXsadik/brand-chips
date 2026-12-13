'use client';
import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/store/cart';
import { ButtonLink } from '@/components/ui/Button';
import CartLines, { useCartLines } from '@/components/ui/CartLines';
import { OfferNudge, TotalRows } from '@/components/ui/OrderTotals';

export default function CartView() {
  const { lines, count, quote: q } = useCartLines();
  const clear = useCart((s) => s.clear);
  // The cart lives in localStorage, so render it only after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="mx-auto max-w-[1200px]">
      <h1 className="font-display text-[clamp(48px,8vw,104px)] uppercase leading-[0.9]">Your bag</h1>
      {!mounted ? (
        <div className="mt-10 h-40 animate-pulse rounded-3xl bg-white/5" aria-hidden />
      ) : lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-white/5 p-8">
          <ShoppingBag size={28} aria-hidden />
          <p className="text-lg">Your bag is empty.</p>
          <ButtonLink href="/#flavours">Browse flavours</ButtonLink>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <section aria-label="Items" className="rounded-3xl bg-white/5 px-5 md:px-8">
            <CartLines lines={lines} />
          </section>
          <aside aria-label="Order summary" className="h-fit rounded-3xl bg-white/5 p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl uppercase">Summary</h2>
            <p className="mt-1 text-sm text-white/60">
              {count} bag{count === 1 ? '' : 's'}
            </p>
            <OfferNudge q={q} className="mt-5" />
            <div className="mt-5">
              <TotalRows q={q} />
            </div>
            <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
              Checkout
            </ButtonLink>
            <p className="mt-3 text-xs text-white/50">Cash on delivery, or pay online with bKash, Nagad, Rocket or card.</p>
            <button type="button" onClick={clear} className="mt-4 text-xs text-white/60 underline underline-offset-4 hover:text-white">
              Empty bag
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
