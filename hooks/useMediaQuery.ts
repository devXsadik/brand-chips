'use client';
import { useEffect, useState } from 'react';

export function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setMatches(m.matches);
    update();
    m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

const toBp = (w: number): Breakpoint => (w < 768 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop');

/** null until mounted, so layout code can wait for the real viewport. */
export function useBreakpoint(): Breakpoint | null {
  const [bp, setBp] = useState<Breakpoint | null>(null);
  useEffect(() => {
    const update = () => setBp(toBp(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return bp;
}
