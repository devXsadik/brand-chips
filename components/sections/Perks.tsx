'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Banknote, Gift, PackageSearch, Truck } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { formatBDT } from '@/lib/format';
import { BUNDLE_MIN_QTY, BUNDLE_PERCENT, DELIVERY_FEE, FREE_DELIVERY_FROM } from '@/lib/pricing';

// Every line here is a real shop rule, driven by lib/pricing, so it never goes out of date.
const PERKS = [
  {
    icon: Gift,
    big: `${BUNDLE_PERCENT}%`,
    title: 'Mix & match',
    text: `Any ${BUNDLE_MIN_QTY} bags or more, any flavours: ${BUNDLE_PERCENT}% off the whole order.`,
    href: '/#flavours',
    cta: 'Build your mix',
  },
  {
    icon: Truck,
    big: formatBDT(FREE_DELIVERY_FROM),
    title: 'Free delivery',
    text: `Free across Bangladesh from ${formatBDT(FREE_DELIVERY_FROM)}. Otherwise a flat ${formatBDT(DELIVERY_FEE)}.`,
  },
  {
    icon: Banknote,
    big: 'COD',
    title: 'Cash on delivery',
    text: 'Pay the rider when your bag arrives, or pay online with bKash, Nagad, Rocket or card.',
  },
  {
    icon: PackageSearch,
    big: 'Live',
    title: 'Track every order',
    text: 'Order number + phone shows where your crunch is, from placed to delivered.',
    href: '/track',
    cta: 'Track an order',
  },
];

export default function Perks() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.perk', {
        y: 48,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} aria-labelledby="perks-title" className="bg-[#0c0c0c] px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/55">
              <span aria-hidden className="h-px w-8 bg-accent" />
              Why order here
            </p>
            <h2 id="perks-title" className="mt-5 font-display text-[clamp(44px,5vw,76px)] uppercase leading-[0.92]">
              Snacking, <span className="text-white/40">sorted.</span>
            </h2>
          </div>
          <p className="max-w-sm text-white/60">Straight from us to your door: no middlemen, no stale shelf stock.</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, big, title, text, href, cta }) => (
            <li
              key={title}
              className="perk group relative flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 transition-colors duration-300 hover:border-white/25 md:p-7"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25"
              />
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-accent">
                <Icon size={20} aria-hidden />
              </span>
              <p aria-hidden className="mt-8 font-display text-[clamp(44px,4.2vw,64px)] leading-none tracking-wide">
                {big}
              </p>
              <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.16em]">{title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-white/60">{text}</p>
              {href && cta && (
                <Link href={href} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
                  {cta}
                  <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
