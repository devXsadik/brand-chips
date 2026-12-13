'use client';
import { useEffect, useRef } from 'react';

/**
 * Calls `onMove(nx, ny)` once per frame with the pointer position normalised to -1..1
 * (viewport centre = 0). Disabled on touch / coarse pointers.
 */
export function useMouseParallax(onMove: (nx: number, ny: number) => void, enabled: boolean) {
  const cb = useRef(onMove);
  cb.current = onMove;

  useEffect(() => {
    if (!enabled || window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const flush = () => {
      raf = 0;
      cb.current(nx, ny);
    };
    const move = (e: PointerEvent) => {
      nx = (e.clientX / window.innerWidth) * 2 - 1;
      ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(flush);
    };
    const leave = () => {
      nx = 0;
      ny = 0;
      if (!raf) raf = requestAnimationFrame(flush);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [enabled]);
}
