'use client';
import { useEffect, useRef } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { useUI } from '@/store/ui';
import { ButtonLink } from './Button';
import CartLines, { useCartLines } from './CartLines';
import { OfferNudge } from './OrderTotals';

export default function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const close = useUI((s) => s.closeCart);
  const { lines, count, quote: q } = useCartLines();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            key="backdrop"
            aria-hidden
            onClick={close}
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <m.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="fixed inset-y-0 right-0 z-[71] flex h-[100dvh] w-full max-w-md flex-col bg-surface-4 shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 320 }}
          >
            <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 id="cart-title" className="font-display text-2xl uppercase tracking-wide">
                Your bag <span className="text-white/50">({count})</span>
              </h2>
              <button ref={closeRef} type="button" onClick={close} aria-label="Close cart" className="glass grid size-10 place-items-center rounded-full">
                <X size={18} />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-white/10">
                  <ShoppingBag size={26} />
                </span>
                <p className="font-display text-3xl uppercase">Your bag is empty</p>
                <p className="text-sm text-white/60">Seven flavours are waiting.</p>
                <ButtonLink href="/#flavours" onClick={close} className="mt-2">
                  Browse flavours
                </ButtonLink>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5">
                  <CartLines lines={lines} onNavigate={close} />
                </div>
                <footer className="border-t border-white/10 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
                  <OfferNudge q={q} className="mb-4" />
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{q.discount > 0 ? 'Subtotal after discount' : 'Subtotal'}</span>
                    <span className="font-display text-2xl tabular-nums">{formatBDT(q.subtotal - q.discount)}</span>
                  </div>
                  <p className="mt-1 text-xs text-white/50">
                    {q.delivery === 0 ? 'Free delivery on this order.' : 'Delivery is added at checkout.'} Cash on delivery available.
                  </p>
                  <ButtonLink href="/checkout" onClick={close} size="lg" className="mt-4 w-full">
                    Checkout
                  </ButtonLink>
                </footer>
              </>
            )}
          </m.aside>
        </>
      )}
    </AnimatePresence>
  );
}
