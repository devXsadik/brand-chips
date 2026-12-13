'use client';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';

// SAMPLE DATA for the demo: replace with real figures before launch.
const STATS = [
  { value: 7, suffix: '', label: 'Bold flavours' },
  { value: 64, suffix: '', label: 'Districts delivered' },
  { value: 250, suffix: 'K+', label: 'Happy snackers' },
  { value: 12, suffix: 'M', label: 'Bags crunched' },
];

export default function Stats() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.stat-num').forEach((el, i) => {
        const target = STATS[i].value;
        const obj = { v: 0 };
        el.textContent = '0';
        gsap.to(obj, {
          v: target,
          duration: 2,
          delay: i * 0.12,
          ease: 'power2.out',
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
          scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
        });
      });
      gsap.from('.stat-item > *', {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} aria-labelledby="stats-title" className="bg-[#0c0c0c] px-4 py-20 md:px-8 md:py-28">
      <h2 id="stats-title" className="sr-only">
        CRUNCHO in numbers
      </h2>
      <dl className="mx-auto grid max-w-[1400px] grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-white/10 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="stat-item flex flex-col items-center justify-center bg-[#0c0c0c] px-4 py-10 text-center md:py-14">
            <dt className="order-2 mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/60 md:text-sm">{s.label}</dt>
            <dd className="order-1 font-display text-[clamp(56px,8vw,120px)] leading-none">
              <span className="stat-num">{s.value}</span>
              <span className="text-accent">{s.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mx-auto mt-4 max-w-[1400px] text-center text-xs text-white/40">Sample figures for demonstration only.</p>
    </section>
  );
}
