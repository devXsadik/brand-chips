'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

/** Ring diameters in "ring units" (1vw on desktop, larger on smaller screens, see --ru). Outer → inner. */
const RINGS = [110, 85, 68, 50, 35, 20];
/** How much of the inner glow colour each ring carries. Outer → inner. */
const MIX = [0, 20, 40, 58, 76, 92];

const mix = (p: number) => `color-mix(in oklab, var(--bg-to) ${Math.max(0, Math.min(100, p))}%, var(--bg-from))`;
const lighten = (c: string, on: boolean) => (on ? `color-mix(in oklab, ${c} 94%, white)` : c);

/** Fine film grain (SVG turbulence), tiled. Breaks up flat colour so the background reads as printed, not clip art. */
export const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function SunburstBackground({ reduced, contained = true }: { reduced: boolean; contained?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.sun-ring').forEach((el, i) => {
        gsap.to(el, { scale: 1.03, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.4 });
      });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={ref} aria-hidden className={`absolute inset-0 z-0 bg-bg-from ${contained ? "overflow-hidden" : ""}`}>
      <div className="absolute size-0" style={{ left: 'var(--stage-x, 50%)', top: 'var(--stage-y)' }}>
        {RINGS.map((s, i) => {
          const light = i % 2 === 1;
          const p = MIX[i];
          return (
            <div
              key={s}
              className="sun-ring absolute rounded-full will-change-transform"
              style={{
                width: `calc(var(--ru) * ${s})`,
                height: `calc(var(--ru) * ${s})`,
                left: `calc(var(--ru) * ${-s / 2})`,
                top: `calc(var(--ru) * ${-s / 2})`,
                background: `radial-gradient(circle at 50% 50%, ${lighten(mix(p + 16), light)} 0%, ${lighten(mix(p + 6), light)} 60%, ${lighten(mix(p - 6), light)} 100%)`,
                boxShadow: `inset 0 0 calc(var(--ru) * 6) rgba(255,255,255,${light ? 0.16 : 0.08}), 0 0 calc(var(--ru) * 8) rgba(0,0,0,0.1)`,
              }}
            />
          );
        })}
      </div>
      {/* Spotlight behind the packet */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at var(--stage-x, 50%) var(--stage-y), rgba(255,255,255,.32) 0%, rgba(255,255,255,.1) 18%, transparent 38%)',
          mixBlendMode: 'soft-light',
        }}
      />
      {contained && (
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgba(0,0,0,.38) 100%)' }}
        />
      )}
      <div className="absolute inset-0 opacity-[0.16] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
