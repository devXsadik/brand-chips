/** Server-safe theme constants (the root layout imports these; lib/theme.ts is client-only). */
export type Theme = 'vivid' | 'pro';
export type Mode = 'dark' | 'light';
export const THEME_KEY = 'cruncho-theme';
export const MODE_KEY = 'cruncho-mode';

/**
 * Runs in <head> before paint, so the saved style and brightness are on <html> before anything renders.
 * Brightness: the visitor's saved choice, else their system setting (dark when unknown).
 */
export const THEME_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem('${THEME_KEY}'),m=localStorage.getItem('${MODE_KEY}');if(t==='pro')d.dataset.theme='pro';if(m==='light'||(!m&&matchMedia('(prefers-color-scheme: light)').matches))d.dataset.mode='light'}catch(e){}`;
