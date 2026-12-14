import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // --font-display switches with the theme (Anton / Fraunces), see globals.css.
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        sans: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      // Flavour colours pass through the theme: unchanged in "vivid", muted in "pro" (see lib/theme.ts).
      colors: {
        // Light/dark mode: `white` is the foreground ink (white in dark mode, near-black in light mode),
        // `neutral-900` is its inverse (text on a `bg-white` pill), `surface-*` are the page backgrounds.
        // Values are space-separated RGB channels in globals.css, so opacity modifiers (text-white/60) work.
        white: 'rgb(var(--fg) / <alpha-value>)',
        neutral: { 900: 'rgb(var(--fg-inv) / <alpha-value>)' },
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
          3: 'rgb(var(--surface-3) / <alpha-value>)',
          4: 'rgb(var(--surface-4) / <alpha-value>)',
        },
        'bg-from': 'color-mix(in oklab, var(--bg-from) var(--tint-lo, 100%), var(--tint-base, #121110))',
        'bg-to': 'color-mix(in oklab, var(--bg-to) var(--tint-hi, 100%), var(--tint-base, #121110))',
        ring: 'color-mix(in oklab, var(--ring) var(--tint-hi, 100%), var(--tint-base, #121110))',
        accent: 'var(--theme-accent, var(--accent))',
        'on-accent': 'var(--theme-on-accent, var(--on-accent))',
        title: 'var(--theme-text, var(--text))',
      },
      screens: { xs: '400px' },
    },
  },
  plugins: [],
};
export default config;
