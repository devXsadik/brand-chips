'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { gsap, useIsoLayoutEffect } from '@/lib/gsap';
import { splitTitle } from '@/lib/text';
import { formatBDT } from '@/lib/format';
import { useAddToCart } from '@/hooks/useAddToCart';

const SPICE = ['Not spicy', 'Mild', 'Hot', 'Extra hot'];

export default function FlavourTitle({ flavour, reduced }: { flavour: Flavour; reduced: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { added, addToCart } = useAddToCart();
  const [shown, setShown] = useState(flavour);
  const [run, setRun] = useState(0);
  const outTl = useRef<gsap.core.Timeline | null>(null);
  const first = useRef(true);

  const q = (sel: string) => Array.from(rootRef.current?.querySelectorAll<HTMLElement>(sel) ?? []);

  // Old title leaves: letters up and out.
  useEffect(() => {
    if (flavour.id === shown.id) {
      // Navigated back before the exit finished: bring the current title back in.
      if (outTl.current?.isActive()) {
        outTl.current.kill();
        setRun((r) => r + 1);
      }
      return;
    }
    outTl.current?.kill();
    const chars = q('.title-char');
    const meta = q('.title-meta');
    const tl = gsap.timeline({
      onComplete: () => {
        setShown(flavour);
        setRun((r) => r + 1);
      },
    });
    if (reduced) {
      tl.to([...chars, ...meta], { autoAlpha: 0, duration: 0.2 });
    } else {
      tl.to(meta, { autoAlpha: 0, y: -8, duration: 0.25, ease: 'power2.in' }, 0).to(
        chars,
        { yPercent: -100, autoAlpha: 0, duration: 0.35, stagger: 0.015, ease: 'power3.in' },
        0,
      );
    }
    outTl.current = tl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flavour, reduced]);

  // New title enters: letters rise from below inside an overflow-hidden mask, then the tagline + CTA.
  useIsoLayoutEffect(() => {
    const chars = q('.title-char');
    const meta = q('.title-meta');
    const tl = gsap.timeline({ delay: first.current ? 0.5 : 0.05 });
    first.current = false;
    if (reduced) {
      tl.fromTo([...chars, ...meta], { autoAlpha: 0, yPercent: 0, y: 0 }, { autoAlpha: 1, duration: 0.3 });
    } else {
      tl.fromTo(
        chars,
        { yPercent: 105, autoAlpha: 1 },
        { yPercent: 0, duration: 0.5, stagger: 0.02, ease: 'power4.out' },
      ).fromTo(
        meta,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' },
        '-=0.2',
      );
    }
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, run]);

  const lines = splitTitle(shown.name);

  return (
    // Copy block under the packet: eyebrow, a compact title, tagline, buttons.
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-x-0 bottom-[76px] z-30 flex flex-col items-center px-4 text-center md:bottom-[96px] lg:bottom-[100px]"
    >
      <p
        data-intro
        className="title-meta mb-2.5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/85 md:mb-3 md:text-[11px]"
      >
        <span aria-hidden className="h-px w-8 bg-white/60 md:w-12" />
        {shown.weight} · {SPICE[shown.spiceLevel]}
        <span aria-hidden className="h-px w-8 bg-white/60 md:w-12" />
      </p>
      {/* Two lines on phones, one line from tablet up. */}
      <h2
        aria-label={shown.name}
        className="hero-title font-display uppercase tracking-[0.03em] text-title text-[clamp(32px,9vw,46px)] leading-[0.95] md:whitespace-nowrap md:text-[clamp(40px,4.8vw,54px)] lg:text-[clamp(44px,3.5vw,60px)]"
      >
        {lines.map((line, li) => (
          <span key={`${shown.id}-${li}`} className="block overflow-hidden px-[0.06em] pb-[0.08em] -mb-[0.08em] md:inline-block md:px-0 md:first:pl-[0.06em] md:last:pr-[0.06em]">
            {li > 0 && <span aria-hidden className="hidden md:inline-block">{' '}</span>}
            {line.split('').map((ch, ci) => (
              <span key={`${shown.id}-${li}-${ci}`} aria-hidden data-intro className="title-char inline-block will-change-transform">
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </span>
        ))}
      </h2>
      <p data-intro className="title-meta mt-3 max-w-[34ch] text-sm font-light text-white/90 md:max-w-md md:text-[15px]">
        {shown.tagline}
      </p>
      <div data-intro className="title-meta pointer-events-auto mt-4 flex items-center gap-2.5 md:mt-5 md:gap-3">
        <button
          type="button"
          aria-label={`Add ${shown.name} to cart, ${formatBDT(shown.price)}`}
          onClick={() => {
            addToCart(shown, 1, document.querySelector('.packet[data-active="true"]'));
          }}
          className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-accent pl-5 pr-1.5 text-sm font-semibold text-on-accent shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] transition-transform duration-300 hover:scale-[1.03] md:h-12 md:pl-6"
        >
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {added ? 'Added' : 'Add to cart'}
          <span className="ml-1 rounded-full bg-black/15 px-3 py-1.5 text-[13px] tabular-nums md:px-3.5">
            {formatBDT(shown.price)}
          </span>
        </button>
        <Link
          href={`/flavours/${shown.slug}`}
          className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/35 bg-black/15 px-5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-black/25 md:h-12 md:px-6"
        >
          Explore
          <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
