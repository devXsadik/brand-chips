'use client';
import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { ButtonLink } from '@/components/ui/Button';
import PacketArt from '@/components/ui/PacketArt';

export default function CTA({ left, right }: { left: Flavour; right: Flavour }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Packets peek in from the sides and drift as the band scrolls through.
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const st = { trigger: rootRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 };
      gsap.fromTo('.cta-left', { xPercent: -40, yPercent: 20, rotation: 6 }, { xPercent: 0, yPercent: -10, rotation: 18, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.cta-right', { xPercent: 40, yPercent: 20, rotation: -6 }, { xPercent: 0, yPercent: -10, rotation: -18, ease: 'none', scrollTrigger: st });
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
    <section ref={rootRef} aria-labelledby="cta-title" className="bg-[#0c0c0c] px-4 pb-20 md:px-8 md:pb-28">
      <div
        className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[40px] px-6 py-24 text-center md:py-32"
        style={{ background: 'radial-gradient(circle at 50% 50%, var(--bg-to) 0%, var(--bg-from) 70%)' }}
      >
        {[110, 80, 52].map((s) => (
          <div
            key={s}
            aria-hidden
            className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-ring opacity-20"
            style={{ width: `${s}%` }}
          />
        ))}
        <div aria-hidden className="cta-left absolute -left-[8%] top-[12%] aspect-[2/3] w-[34%] drop-shadow-2xl sm:-left-[4%] sm:w-[22%] lg:w-[17%]">
          <PacketArt flavour={left} />
        </div>
        <div aria-hidden className="cta-right absolute -right-[8%] top-[18%] aspect-[2/3] w-[34%] drop-shadow-2xl sm:-right-[4%] sm:w-[22%] lg:w-[17%]">
          <PacketArt flavour={right} />
        </div>

        <div className="cta-copy relative z-10 mx-auto flex max-w-xl flex-col items-center">
          <h2 id="cta-title" className="hero-title font-display text-[clamp(56px,11vw,150px)] uppercase leading-[0.88]">
            Hungry yet?
          </h2>
          <p className="mt-5 max-w-sm text-base text-white/90 md:text-lg">Seven flavours, delivered across Bangladesh. Pick a bag, or pick them all.</p>
          <div className="mt-8">
            <ButtonLink href="/#shop" variant="white" size="lg">
              Order now <ArrowRight size={18} aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
