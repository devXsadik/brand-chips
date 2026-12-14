'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Flavour } from '@/data/flavours';
import type { Breakpoint } from '@/hooks/useMediaQuery';
import { useMouseParallax } from '@/hooks/useMouseParallax';
import { gsap, useIsoLayoutEffect } from '@/lib/gsap';
import PacketArt from '@/components/ui/PacketArt';

/** x in vw, y in vh, rotation in degrees. Index = |offset| from the active packet. */
type Slot = { x: number; y: number; s: number; r: number; o: number };
const LAYOUTS: Record<Breakpoint, { visible: number; slots: Slot[] }> = {
  // Only the two neighbours show: smaller, faded and (via CSS) out of focus, so the active packet leads.
  desktop: {
    visible: 1,
    slots: [
      { x: 0, y: 0, s: 1, r: 0, o: 1 },
      { x: 31, y: 7, s: 0.6, r: 11, o: 0.6 },
      { x: 44, y: 14, s: 0.45, r: 20, o: 0 },
      { x: 52, y: 22, s: 0.36, r: 28, o: 0 },
    ],
  },
  tablet: {
    visible: 1,
    slots: [
      { x: 0, y: 0, s: 1, r: 0, o: 1 },
      { x: 33, y: 5, s: 0.62, r: 11, o: 0.65 },
      { x: 46, y: 10, s: 0.5, r: 20, o: 0 },
      { x: 52, y: 18, s: 0.42, r: 28, o: 0 },
    ],
  },
  mobile: {
    visible: 1,
    slots: [
      { x: 0, y: 0, s: 1, r: 0, o: 1 },
      { x: 58, y: 3, s: 0.64, r: 10, o: 0.9 },
      { x: 80, y: 9, s: 0.46, r: 20, o: 0 },
      { x: 96, y: 15, s: 0.36, r: 28, o: 0 },
    ],
  },
};

const wrapOffset = (i: number, active: number, n: number) => {
  let o = (((i - active) % n) + n) % n;
  if (o > n / 2) o -= n;
  return o;
};

function slotFor(offset: number, bp: Breakpoint) {
  const L = LAYOUTS[bp];
  const a = Math.abs(offset);
  const s = L.slots[Math.min(a, L.slots.length - 1)];
  const sign = Math.sign(offset);
  const W = window.innerWidth;
  const H = window.innerHeight;
  return {
    x: (sign * s.x * W) / 100,
    y: (s.y * H) / 100,
    scale: s.s,
    rotation: sign * s.r,
    autoAlpha: a > L.visible ? 0 : s.o,
    zIndex: 20 - a * 2,
  };
}

type Props = {
  flavours: Flavour[];
  index: number;
  bp: Breakpoint | null;
  reduced: boolean;
  onSelect: (i: number) => void;
  onHoverChange: (hovering: boolean) => void;
};

export default function PacketArc({ flavours, index, bp, reduced, onSelect, onHoverChange }: Props) {
  const n = flavours.length;
  const items = useRef<HTMLButtonElement[]>([]);
  const floats = useRef<HTMLDivElement[]>([]);
  const tilts = useRef<HTMLDivElement[]>([]);
  const prevOffsets = useRef<number[] | null>(null);
  const prevBp = useRef<Breakpoint | null>(null);
  const state = useRef({ index, bp });
  state.current = { index, bp };

  // Position every packet on the arc.
  useIsoLayoutEffect(() => {
    if (!bp) return;
    const offsets = flavours.map((_, i) => wrapOffset(i, index, n));
    const prev = prevOffsets.current;

    items.current.forEach((el, i) => {
      const t = slotFor(offsets[i], bp);
      if (!prev) {
        // Intro: rise in from below, centre first.
        gsap.set(el, { xPercent: -50, yPercent: -50, transformOrigin: '50% 70%', x: t.x, rotation: t.rotation, scale: t.scale, zIndex: t.zIndex, y: t.y + window.innerHeight * 0.3, autoAlpha: 0 });
        gsap.to(el, { y: t.y, autoAlpha: t.autoAlpha, duration: reduced ? 0.4 : 1.2, ease: 'power3.out', delay: 0.1 + Math.abs(offsets[i]) * 0.08 });
        return;
      }
      if (prevBp.current !== bp) {
        gsap.set(el, { ...t });
        return;
      }
      gsap.set(el, { zIndex: t.zIndex });
      const wrapped = Math.abs(offsets[i] - prev[i]) > n / 2;
      if (reduced || wrapped) {
        // Simple fade for reduced motion, and for packets wrapping from one end of the arc to the other.
        gsap
          .timeline()
          .to(el, { autoAlpha: 0, duration: reduced ? 0.2 : 0.3, ease: 'power1.in', overwrite: 'auto' })
          .set(el, { x: t.x, y: reduced ? t.y : t.y + 60, scale: t.scale, rotation: t.rotation })
          .to(el, { autoAlpha: t.autoAlpha, y: t.y, duration: reduced ? 0.3 : 0.5, ease: 'power3.out' });
      } else {
        gsap.to(el, {
          x: t.x,
          y: t.y,
          scale: t.scale,
          rotation: t.rotation,
          autoAlpha: t.autoAlpha,
          duration: 0.8,
          ease: 'power3.inOut',
          delay: Math.abs(offsets[i]) * 0.03,
          overwrite: 'auto',
        });
      }
    });

    prevOffsets.current = offsets;
    prevBp.current = bp;
  }, [index, bp, reduced]);

  // Keep positions correct on resize (vw/vh based).
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const { index: a, bp: b } = state.current;
        if (!b || !prevOffsets.current) return;
        items.current.forEach((el, i) => gsap.set(el, slotFor(wrapOffset(i, a, n), b)));
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [n]);

  // Idle float on the active packet only.
  useEffect(() => {
    const f = floats.current[index];
    if (!f || reduced) return;
    const tl = gsap
      .timeline({ delay: 0.8 })
      .to(f, { y: -8, rotation: 2, duration: 1.5, ease: 'sine.inOut' })
      .to(f, { y: 8, rotation: -2, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    return () => {
      tl.kill();
      gsap.to(f, { y: 0, rotation: 0, duration: 0.6, ease: 'power2.out' });
    };
  }, [index, reduced]);

  // Tilt the active packet toward the cursor (max 8deg), desktop only.
  const tiltEnabled = bp === 'desktop' && !reduced;
  const quick = useRef<{ rx: gsap.QuickToFunc; ry: gsap.QuickToFunc } | null>(null);
  useEffect(() => {
    const el = tilts.current[index];
    if (!el || !tiltEnabled) return;
    gsap.set(el, { transformPerspective: 1000 });
    quick.current = {
      rx: gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' }),
      ry: gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' }),
    };
    return () => {
      quick.current = null;
      gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
    };
  }, [index, tiltEnabled]);
  useMouseParallax((nx, ny) => {
    quick.current?.ry(nx * 8);
    quick.current?.rx(-ny * 8);
  }, tiltEnabled);

  useEffect(() => {
    const els = items.current;
    return () => {
      gsap.killTweensOf(els);
    };
  }, []);

  return (
    // No z-index here: each packet joins the hero stacking context (active = 20, sides 18, 16…),
    // so other hero layers (e.g. the side counter at z-5) can sit between them.
    <div className="pointer-events-none absolute inset-0">
      {flavours.map((f, i) => {
        const active = i === index;
        return (
          <button
            key={f.id}
            type="button"
            ref={(el) => {
              if (el) items.current[i] = el;
            }}
            onClick={() => !active && onSelect(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onHoverChange(true)}
            onPointerLeave={() => onHoverChange(false)}
            aria-label={active ? `${f.name}, current flavour` : `Show ${f.name}`}
            aria-current={active ? 'true' : undefined}
            tabIndex={active ? -1 : 0}
            data-active={active}
            className="packet pointer-events-auto absolute block cursor-pointer select-none outline-offset-8 data-[active=true]:cursor-default"
            style={{ visibility: 'hidden' }}
          >
            <span aria-hidden className="packet-glow pointer-events-none absolute -inset-x-[45%] -inset-y-[18%] rounded-full" />
            <span className="packet-shadow pointer-events-none absolute -bottom-[3%] left-[12%] h-[7%] w-[76%] rounded-full bg-black/45 blur-xl" />
            <div ref={(el) => { if (el) floats.current[i] = el; }} className="h-full w-full will-change-transform">
              <div ref={(el) => { if (el) tilts.current[i] = el; }} className="relative h-full w-full">
                {f.packetImage ? (
                  <Image
                    src={f.packetImage}
                    alt=""
                    fill
                    priority={i === 0}
                    sizes="(max-width: 767px) 70vw, 40vw"
                    className="object-contain"
                    draggable={false}
                  />
                ) : (
                  <PacketArt flavour={f} shine={active && !reduced} />
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
