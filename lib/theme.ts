'use client';
import { useSyncExternalStore } from 'react';
import { MODE_KEY, THEME_KEY, type Mode, type Theme } from './theme-script';

export type { Mode, Theme };

/**
 * Two independent switches on <html>, both applied entirely in CSS (see globals.css), so the
 * server-rendered HTML is the same for every combination and there is no flash or hydration mismatch.
 * An inline script in the root layout sets both attributes from localStorage before the first paint.
 *
 * data-theme (style):
 *  - "vivid": the loud, full-colour flavour theme (default).
 *  - "pro":   a quieter, editorial theme: only a hint of each flavour's colour, a champagne/brass
 *             accent, a serif display face and no decorative noise.
 * data-mode (brightness):
 *  - "dark" (default) / "light". Without a saved choice it follows the system setting.
 */

/**
 * A flavour colour as the current theme shows it: unchanged in "vivid", mostly mixed into the
 * page base in "pro" (amounts come from --tint-lo / --tint-hi, see globals.css).
 * Use for every inline style built from flavour colours.
 */
export const tint = (c: string, level: 'lo' | 'hi' = 'lo') =>
  `color-mix(in oklab, ${c} var(--tint-${level}, 100%), var(--tint-base, #121110))`;

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });
  return () => mo.disconnect();
};

const readTheme = (): Theme => (document.documentElement.dataset.theme === 'pro' ? 'pro' : 'vivid');
const readMode = (): Mode => (document.documentElement.dataset.mode === 'light' ? 'light' : 'dark');

/** Current style; null during SSR/hydration (the server cannot know it). */
export function useTheme(): Theme | null {
  return useSyncExternalStore<Theme | null>(subscribe, readTheme, () => null);
}

/** Current brightness; null during SSR/hydration. */
export function useMode(): Mode | null {
  return useSyncExternalStore<Mode | null>(subscribe, readMode, () => null);
}

/** Sets an <html> data attribute (removing it for the default value), saves it, cross-fades the page. */
function apply(attr: 'theme' | 'mode', value: string, isDefault: boolean, key: string) {
  const set = () => {
    if (isDefault) delete document.documentElement.dataset[attr];
    else document.documentElement.dataset[attr] = value;
  };
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice just won't persist */
  }
  // Cross-fade the whole page where supported; otherwise switch instantly.
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (doc.startViewTransition && !reduced) doc.startViewTransition(set);
  else set();
}

export const setTheme = (next: Theme) => apply('theme', next, next === 'vivid', THEME_KEY);
export const setMode = (next: Mode) => apply('mode', next, next === 'dark', MODE_KEY);
