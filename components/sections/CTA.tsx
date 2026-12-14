'use client';
import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { ButtonLink } from '@/components/ui/Button';
import PacketArt from '@/components/ui/PacketArt';
import { GRAIN } from '@/components/hero/SunburstBackground';
import { formatBDT } from '@/lib/format';
import { tint } from '@/lib/theme';
import { BUNDLE_MIN_QTY, BUNDLE_PERCENT, FREE_DELIVERY_FROM } from '@/lib/pricing';

export default function CTA({ left, right }: { left: Flavour; right: Flavour }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Packets peek in from the sides and drift as the band scrolls through.
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const st = { trigger: rootRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 };
      gsap.fromTo('.cta-left', { y: 60, rotation: -4 }, { y: -40, rotation: -14, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.cta-right', { y: -20, rotation: 4 }, { y: 50, rotation: 14, ease: 'none', scrollTrigger: st });
      gsap.from('.cta-copy > *', {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 75%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} aria-labelledby="cta-title" className="bg-surface px-4 pb-20 md:px-8 md:pb-28">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[40px] border border-white/10 bg-surface-4 px-6 pb-16 pt-20 text-center md:py-28">
        {/* Colour comes from the flavour packets: deep glows, never a pale wash behind white text. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(60% 90% at 0% 60%, color-mix(in oklab, ${tint(left.colors.bgFrom)} 80%, transparent) 0%, transparent 70%), radial-gradient(60% 90% at 100% 40%, color-mix(in oklab, ${tint(right.colors.bgFrom)} 80%, transparent) 0%, transparent 70%)`,
          }}
        />
        <div aria-hidden className="grain absolute inset-0 opacity-[0.05]" style={{ backgroundImage: GRAIN }} />
        <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
        <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />

        <div aria-hidden className="cta-left absolute left-[3%] top-[20%] hidden aspect-[2/3] w-[15%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] md:block lg:left-[6%] lg:w-[13%]">
          <PacketArt flavour={left} />
        </div>
        <div aria-hidden className="cta-right absolute right-[3%] top-[24%] hidden aspect-[2/3] w-[15%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] md:block lg:right-[6%] lg:w-[13%]">
          <PacketArt flavour={right} />
        </div>

        <div className="cta-copy relative z-10 mx-auto flex max-w-xl flex-col items-center">
          <p className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 backdrop-blur">
            Mix any {BUNDLE_MIN_QTY} · save {BUNDLE_PERCENT}%
          </p>
          <h2 id="cta-title" className="mt-6 font-display text-[clamp(56px,10vw,140px)] uppercase leading-[0.88]">
            Hungry yet?
          </h2>
          <p className="mt-5 max-w-sm text-base text-white/70 md:text-lg">
            Seven flavours, delivered across Bangladesh. Cash on delivery, free from <span className="whitespace-nowrap">{formatBDT(FREE_DELIVERY_FROM)}</span>.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/#flavours" variant="white" size="lg">
              Build your mix <ArrowRight size={18} aria-hidden />
            </ButtonLink>
            <ButtonLink href="/track" variant="glass" size="lg">
              Track an order
            </ButtonLink>
          </div>
          {/* Small screens: the two packets sit under the buttons instead of crowding the headline. */}
          <div aria-hidden className="mt-12 flex justify-center gap-2 md:hidden">
            <div className="aspect-[2/3] w-[30vw] max-w-[130px] -rotate-12 drop-shadow-2xl">
              <PacketArt flavour={left} />
            </div>
            <div className="mt-6 aspect-[2/3] w-[30vw] max-w-[130px] rotate-12 drop-shadow-2xl">
              <PacketArt flavour={right} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
