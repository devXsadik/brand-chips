'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import type { Flavour } from '@/data/flavours';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { cn } from '@/lib/text';
import FlavourCard from './FlavourCard';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'spicy', label: 'Spicy' },
  { id: 'mild', label: 'Mild' },
  { id: 'bestseller', label: 'Bestseller' },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const matches = (f: Flavour, id: FilterId) =>
  id === 'all' || (id === 'spicy' ? f.spiceLevel >= 2 : id === 'mild' ? f.spiceLevel <= 1 : !!f.bestseller);

export default function FlavourGrid({ flavours }: { flavours: Flavour[] }) {
  const [filter, setFilter] = useState<FilterId>('all');
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const list = flavours.filter((f) => matches(f, filter));

  // Scroll-in: heading lines rise, cards fade + rise in staggered batches.
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.grid-head > *', {
        y: 40,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.grid-head', start: 'top 85%', once: true },
      });
      gsap.set('.card-reveal', { y: 80, autoAlpha: 0 });
      ScrollTrigger.batch('.card-reveal', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true }),
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      id="flavours"
      aria-labelledby="flavours-title"
      className="relative overflow-hidden bg-surface-2 py-24 md:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[60vh] w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, color-mix(in oklab, var(--bg-from) var(--tint-lo, 100%), var(--tint-base, #121110)), transparent)' }}
      />
      <span id="shop" className="absolute top-0" aria-hidden />
      <div className="relative mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid-head flex flex-col items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">{flavours.length} flavours, one crunch</p>
          <h2 id="flavours-title" className="mt-3 font-display text-[clamp(52px,9vw,128px)] uppercase leading-[0.9]">
            Pick your crunch
          </h2>
          <div role="group" aria-label="Filter flavours" className="glass mt-8 inline-flex flex-wrap justify-center gap-1 rounded-full p-1">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className="relative rounded-full px-5 py-2 text-sm font-medium"
                >
                  {active && (
                    <m.span
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-full bg-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={cn('relative z-10', active ? 'text-on-accent' : 'text-white/80 hover:text-white')}>{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <m.ul layout className="mt-16 grid grid-cols-1 gap-x-6 gap-y-10 xs:px-6 sm:grid-cols-2 sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((f) => (
              <m.li
                key={f.id}
                layout={!reduced}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: reduced ? 0.15 : 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="card-reveal">
                  <FlavourCard flavour={f} />
                </div>
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
        <p className="sr-only" aria-live="polite">{`${list.length} flavours shown`}</p>
      </div>
    </section>
  );
}
