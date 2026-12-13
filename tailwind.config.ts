import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-anton)', 'Impact', 'sans-serif'],
        sans: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      colors: {
        'bg-from': 'var(--bg-from)',
        'bg-to': 'var(--bg-to)',
        ring: 'var(--ring)',
        accent: 'var(--accent)',
        'on-accent': 'var(--on-accent)',
        title: 'var(--text)',
      },
      screens: { xs: '400px' },
    },
  },
  plugins: [],
};
export default config;
