'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Flavour } from '@/data/flavours';
import type { Breakpoint } from '@/hooks/useMediaQuery';
import { useMouseParallax } from '@/hooks/useMouseParallax';
import { gsap } from '@/lib/gsap';
import ChipArt from '@/components/ui/ChipArt';

/** Seeded PRNG so server and client render identical chips. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// [left %, top %, depth]. Fewer, deliberate chips: small far ones (soft blur), a few sharp mid ones,
// and one big out-of-focus chip close to the camera (depth > 1) for depth of field.
// The first 5 are the ones kept on mobile.
const SPOTS: Array<[number, number, number]> = [
  [13, 24, 0.75], [87, 26, 0.55], [52, 9, 0.3], [84, 72, 0.85], [9, 58, 0.35],
  [93, 50, 0.3], [11, 86, 1.6],
];

const rand = mulberry32(7);
const CHIPS = SPOTS.map(([x, y, depth], i) => ({
  i,
  x,
  y,
  depth,
  size: Math.round(depth > 1 ? 170 : 30 + depth * 60),
  rot: Math.round(rand() * 360),
  floatY: 10 + rand() * 10,
  floatR: 6 + rand() * 9,
  dur: 4 + rand() * 4,
  blur: depth > 1 ? 7 : depth < 0.45 ? 2 : 0,
}));

type Props = { flavour: Flavour; index: number; bp: Breakpoint | null; reduced: boolean };

export default function FloatingChips({ flavour, index, bp, reduced }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(flavour);
  const outer = useRef<HTMLDivElement[]>([]);
  const mid = useRef<HTMLDivElement[]>([]);
  const inner = useRef<HTMLDivElement[]>([]);
  const quick = useRef<Array<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc }>>([]);
  const prevIndex = useRef(index);

  // Intro + continuous float
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        outer.current,
        { autoAlpha: 0, scale: 0.4 },
        { autoAlpha: 1, scale: 1, duration: 1, ease: 'back.out(1.6)', stagger: 0.05, delay: 0.4 },
      );
      if (reduced) return;
      CHIPS.forEach((c) => {
        const el = inner.current[c.i];
        gsap.fromTo(
          el,
          { y: -c.floatY, rotation: -c.floatR },
          { y: c.floatY, rotation: c.floatR, duration: c.dur, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -c.dur * rand() },
        );
      });
      quick.current = CHIPS.map((c) => ({
        x: gsap.quickTo(outer.current[c.i], 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(outer.current[c.i], 'y', { duration: 0.9, ease: 'power3' }),
      }));
    }, rootRef);
    return () => {
      quick.current = [];
      ctx.revert();
    };
  }, [reduced]);

  // Mouse parallax: closer chips (higher depth) move more. Desktop/tablet with a fine pointer only.
  useMouseParallax(
    (nx, ny) => {
      quick.current.forEach((q, i) => {
        const d = CHIPS[i].depth;
        q.x(-nx * 40 * d);
        q.y(-ny * 30 * d);
      });
    },
    !reduced && bp !== null && bp !== 'mobile',
  );

  // Burst outward on slide change, swap the chip image at the peak, settle back.
  useEffect(() => {
    if (prevIndex.current === index) return;
    prevIndex.current = index;
    if (reduced) {
      setShown(flavour);
      return;
    }
    const mids = mid.current;
    const tl = gsap.timeline();
    CHIPS.forEach((c) => {
      const el = mids[c.i];
      const dx = c.x - 50;
      const dy = c.y - 45;
      const len = Math.hypot(dx, dy) || 1;
      const dist = 20 + 40 * c.depth;
      tl.to(el, { x: (dx / len) * dist, y: (dy / len) * dist, scale: 1.12, duration: 0.25, ease: 'power2.out' }, 0);
    });
    tl.call(() => setShown(flavour), undefined, 0.25);
    tl.to(mids, { x: 0, y: 0, scale: 1, duration: 0.35, ease: 'power2.inOut' }, 0.25);
    return () => {
      tl.kill();
      gsap.set(mids, { x: 0, y: 0, scale: 1 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <div ref={rootRef} aria-hidden className="floating-chips pointer-events-none absolute inset-0 z-10">
      {CHIPS.map((c) => (
        <div
          key={c.i}
          ref={(el) => {
            if (el) outer.current[c.i] = el;
          }}
          data-intro
          className={c.i >= 5 ? 'absolute will-change-transform max-md:hidden' : 'absolute will-change-transform'}
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            width: c.size,
            height: c.size * 0.8,
            marginLeft: -c.size / 2,
            marginTop: -c.size * 0.4,
          }}
        >
          <div ref={(el) => { if (el) mid.current[c.i] = el; }} className="h-full w-full">
            <div ref={(el) => { if (el) inner.current[c.i] = el; }} className="h-full w-full will-change-transform">
              <div
                className="h-full w-full"
                style={{
                  transform: `rotate(${c.rot}deg)`,
                  filter: c.blur ? `blur(${c.blur}px)` : 'drop-shadow(0 8px 10px rgba(0,0,0,.25))',
                  opacity: c.blur ? (c.depth > 1 ? 0.9 : 0.7) : 1,
                }}
              >
                {shown.chipImage ? (
                  <Image src={shown.chipImage} alt="" fill sizes="90px" className="object-contain" />
                ) : (
                  <ChipArt seasoning={shown.colors.seasoning} className="h-full w-full" />
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
