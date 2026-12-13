'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

type Options = {
  count: number;
  autoplayMs?: number;
  /** isAnimating lock: further navigation is ignored for this long. */
  lockMs?: number;
  /** Autoplay resumes this long after the last user interaction. */
  resumeAfterMs?: number;
  startPaused?: boolean;
};

type NavOpts = { user?: boolean };

export function useCarousel({
  count,
  autoplayMs = 4500,
  lockMs = 900,
  resumeAfterMs = 8000,
  startPaused = false,
}: Options) {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const lockRef = useRef(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout>>();
  const holdTimer = useRef<ReturnType<typeof setTimeout>>();

  const [userPaused, setUserPaused] = useState(startPaused);
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [holding, setHolding] = useState(false);
  const [inView, setInView] = useState(true);

  const progressRef = useRef<HTMLDivElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => setUserPaused(startPaused), [startPaused]);

  const hold = useCallback(() => {
    setHolding(true);
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setHolding(false), resumeAfterMs);
  }, [resumeAfterMs]);

  const goTo = useCallback(
    (target: number, opts: NavOpts = {}) => {
      if (count <= 1 || lockRef.current) return false;
      const next = ((target % count) + count) % count;
      if (next === indexRef.current) return false;
      lockRef.current = true;
      clearTimeout(lockTimer.current);
      lockTimer.current = setTimeout(() => (lockRef.current = false), lockMs);
      indexRef.current = next;
      setIndex(next);
      if (opts.user) hold();
      return true;
    },
    [count, lockMs, hold],
  );

  const next = useCallback((opts?: NavOpts) => goTo(indexRef.current + 1, opts), [goTo]);
  const prev = useCallback((opts?: NavOpts) => goTo(indexRef.current - 1, opts), [goTo]);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  // Autoplay is driven by the progress tween itself, so the bar and the slide change never drift.
  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    const proxy = { p: 0 };
    if (progressRef.current) progressRef.current.style.transform = 'scaleX(0)';
    const t = gsap.to(proxy, {
      p: 1,
      duration: autoplayMs / 1000,
      ease: 'none',
      paused: true,
      onUpdate: () => {
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${proxy.p})`;
      },
      onComplete: () => {
        if (!nextRef.current()) t.restart();
      },
    });
    tweenRef.current = t;
    return () => {
      t.kill();
    };
  }, [index, autoplayMs]);

  const playing = !userPaused && !hovered && !hidden && !holding && inView;
  useEffect(() => {
    const t = tweenRef.current;
    if (!t) return;
    if (playing) t.play();
    else t.pause();
  }, [playing, index]);

  useEffect(
    () => () => {
      clearTimeout(lockTimer.current);
      clearTimeout(holdTimer.current);
    },
    [],
  );

  const togglePlay = useCallback(() => setUserPaused((p) => !p), []);

  return { index, goTo, next, prev, playing, userPaused, togglePlay, setHovered, setInView, progressRef };
}
