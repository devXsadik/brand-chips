'use client';
import { useEffect, useRef } from 'react';
import type { Flavour } from '@/data/flavours';
import { useCarousel } from '@/hooks/useCarousel';
import { useBreakpoint } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, useIsoLayoutEffect } from '@/lib/gsap';
import { readableOn } from '@/lib/color';
import BottomBar from '@/components/layout/BottomBar';
import SunburstBackground from './SunburstBackground';
import FloatingChips from './FloatingChips';
import PacketArc from './PacketArc';
import FlavourTitle from './FlavourTitle';
import SlideCounter from './SlideCounter';
import { CarouselArrows, CarouselDots } from './CarouselControls';

const SWIPE_PX = 50;
const WHEEL_THROTTLE_MS = 1000;

export default function HeroCarousel({ flavours }: { flavours: Flavour[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const bp = useBreakpoint();
  const n = flavours.length;
  const c = useCarousel({ count: n, startPaused: reduced });
  const active = flavours[c.index];

  const userNext = () => c.next({ user: true });
  const userPrev = () => c.prev({ user: true });
  const userGoTo = (i: number) => c.goTo(i, { user: true });

  // Flavour colours → CSS variables. :root gets them at once (navbar, buttons and the rest of the page
  // follow); only the hero cross-fades them. Tweening inherited vars on :root restyled the whole
  // document every frame of every slide change (~50ms/frame); on the hero it is one subtree.
  const firstColour = useRef(true);
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    const hero = rootRef.current;
    const { bgFrom, bgTo, ring, accent, text } = active.colors;
    const vars = { '--bg-from': bgFrom, '--bg-to': bgTo, '--ring': ring, '--accent': accent, '--text': text };
    root.style.setProperty('--on-accent', readableOn(accent));
    gsap.set(root, vars);
    if (!hero) return;
    if (firstColour.current) {
      firstColour.current = false;
      gsap.set(hero, vars);
      return;
    }
    gsap.to(hero, { ...vars, duration: reduced ? 0.3 : 0.9, ease: 'power2.inOut', overwrite: 'auto' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.index]);

  // Pause autoplay while the hero is off-screen; keyboard only acts while it is visible.
  const inViewRef = useRef(true);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      inViewRef.current = e.isIntersecting;
      c.setInView(e.isIntersecting);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard, horizontal wheel/trackpad, and touch swipe.
  const nav = useRef({ next: userNext, prev: userPrev });
  nav.current = { next: userNext, prev: userPrev };
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const onKey = (e: KeyboardEvent) => {
      if (!inViewRef.current || e.altKey || e.metaKey || e.ctrlKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.body.style.overflow === 'hidden') return; // a menu/modal is open
      if (e.key === 'ArrowRight') nav.current.next();
      else if (e.key === 'ArrowLeft') nav.current.prev();
    };

    // One slide per gesture: fire on the first event, then ignore the momentum tail.
    let lastFire = 0;
    let lastEvent = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
      e.preventDefault();
      const now = performance.now();
      const fresh = now - lastEvent > 200;
      lastEvent = now;
      if (!fresh || now - lastFire < WHEEL_THROTTLE_MS) return;
      lastFire = now;
      if (e.deltaX > 0) nav.current.next();
      else nav.current.prev();
    };

    let sx = 0;
    let sy = 0;
    let tracking = false;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      tracking = true;
    };
    const onEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) nav.current.next();
        else nav.current.prev();
      }
    };

    window.addEventListener('keydown', onKey);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchend', onEnd);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="home"
      aria-roledescription="carousel"
      aria-label="Cruncho flavours"
      className="hero on-color relative isolate h-[100svh] min-h-[600px] w-full touch-pan-y overflow-hidden md:min-h-[700px]"
    >
      <SunburstBackground reduced={reduced} palette={{ from: active.colors.bgFrom, to: active.colors.bgTo }} />
      <FloatingChips flavour={active} index={c.index} bp={bp} reduced={reduced} />
      <PacketArc
        flavours={flavours}
        index={c.index}
        bp={bp}
        reduced={reduced}
        onSelect={userGoTo}
        onHoverChange={c.setHovered}
      />
      <FlavourTitle flavour={active} reduced={reduced} />
      <SlideCounter current={c.index + 1} total={n} />

      <CarouselDots
        flavours={flavours}
        index={c.index}
        onSelect={userGoTo}
        className="absolute left-8 top-1/2 z-40 hidden -translate-y-1/2 lg:flex xl:left-10"
      />
      <BottomBar controls={<CarouselArrows onPrev={userPrev} onNext={userNext} />} />

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Flavour ${c.index + 1} of ${n}: ${active.name}. ${active.tagline}`}
      </p>
    </section>
  );
}
