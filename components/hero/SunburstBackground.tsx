'use client';
import { useEffect, useState } from 'react';
import { tint } from '@/lib/theme';

/** Ring diameters in "ring units" (1vw on desktop, larger on smaller screens, see --ru). Outer → inner. */
const RINGS = [110, 85, 68, 50, 35, 20];
/** How much of the inner glow colour each ring carries. Outer → inner. */
const MIX = [0, 20, 40, 58, 76, 92];

const lighten = (c: string, on: boolean) => (on ? `color-mix(in oklab, ${c} var(--ring-light, 94%), white)` : c);

/** Fine film grain (SVG turbulence), tiled. Breaks up flat colour so the background reads as printed, not clip art. */
export const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

type Palette = { from: string; to: string };
const VAR_PALETTE: Palette = { from: 'var(--bg-from)', to: 'var(--bg-to)' };

/** One full backdrop: base fill plus the ring stack, all in the given colours. */
function RingLayer({ from, to, breathe, className, onAnimationEnd }: Palette & { breathe: boolean; className?: string; onAnimationEnd?: () => void }) {
  const mix = (p: number) => `color-mix(in oklab, ${tint(to, 'hi')} ${Math.max(0, Math.min(100, p))}%, ${tint(from)})`;
  return (
    <div className={`absolute inset-0 ${className ?? ''}`} style={{ background: tint(from) }}
      onAnimationEnd={(e) => e.target === e.currentTarget && onAnimationEnd?.()}
    >
      <div className={`absolute size-0 ${breathe ? 'sun-breathe' : ''}`} style={{ left: 'var(--stage-x, 50%)', top: 'var(--stage-y)' }}>
        {RINGS.map((s, i) => {
          const light = i % 2 === 1;
          const p = MIX[i];
          return (
            <div
              key={s}
              className="absolute rounded-full"
              style={{
                width: `calc(var(--ru) * ${s})`,
                height: `calc(var(--ru) * ${s})`,
                left: `calc(var(--ru) * ${-s / 2})`,
                top: `calc(var(--ru) * ${-s / 2})`,
                // The soft inner rim used to be a blurred inset box-shadow (plus a blurred outer one): on
                // viewport-sized circles those were the most expensive thing to paint. Same rim as a gradient.
                background: `radial-gradient(circle closest-side, transparent ${Math.round(100 - (1200 / s))}%, rgb(255 255 255 / calc(${light ? 0.14 : 0.07} * var(--ring-rim, 1))) 100%), radial-gradient(circle at 50% 50%, ${lighten(mix(p + 16), light)} 0%, ${lighten(mix(p + 6), light)} 60%, ${lighten(mix(p - 6), light)} 100%)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Sunburst backdrop.
 * With `palette` (the hero), each colour change mounts a new ring layer in literal colours that fades in
 * over the old one: it is painted once and then only its opacity animates, on the compositor.
 * (Repainting six blurred, viewport-sized rings on every frame of a colour tween cost ~70ms a frame.)
 * Without `palette` the rings follow the --bg-from / --bg-to variables.
 */
export default function SunburstBackground({
  reduced,
  contained = true,
  palette,
}: {
  reduced: boolean;
  contained?: boolean;
  palette?: Palette;
}) {
  const [layers, setLayers] = useState(() => [{ key: 0, ...(palette ?? VAR_PALETTE) }]);

  useEffect(() => {
    if (!palette) return;
    setLayers((ls) => {
      const top = ls[ls.length - 1];
      if (top.from === palette.from && top.to === palette.to) return ls;
      // Keep what is on screen (possibly mid-fade) under the incoming layer.
      return [...ls.slice(-2), { key: top.key + 1, ...palette }];
    });
  }, [palette?.from, palette?.to]); // eslint-disable-line react-hooks/exhaustive-deps

  const settle = (key: number) => setLayers((ls) => (ls.length > 1 && ls[ls.length - 1].key === key ? ls.slice(-1) : ls));

  return (
    <div aria-hidden className={`absolute inset-0 z-0 ${contained ? 'overflow-hidden' : ''}`}>
      <div className="absolute inset-0">
        {layers.map((l, i) => (
          <RingLayer
            key={l.key}
            from={l.from}
            to={l.to}
            breathe={!reduced}
            className={i > 0 ? (reduced ? 'sun-fade sun-fade-fast' : 'sun-fade') : undefined}
            onAnimationEnd={i > 0 ? () => settle(l.key) : undefined}
          />
        ))}
      </div>
      {/* Spotlight behind the packet */}
      <div
        className="absolute inset-0"
        style={{
          background:
            // Plain alpha instead of mix-blend soft-light: a blend layer over animated content
            // forces the whole hero to be re-blended every frame. Looks near-identical.
            'radial-gradient(circle at var(--stage-x, 50%) var(--stage-y), rgba(255,255,255,.14) 0%, rgba(255,255,255,.05) 18%, transparent 38%)',
        }}
      />
      {contained && (
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgba(0,0,0,var(--vignette, .38)) 100%)' }}
        />
      )}
      {/* Normal blending at low opacity (was mix-blend-overlay, the single most expensive layer here). */}
      <div className="grain absolute inset-0 opacity-[0.06]" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
