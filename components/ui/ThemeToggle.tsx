'use client';
import type { LucideIcon } from 'lucide-react';
import { Gem, Moon, Sparkles, Sun } from 'lucide-react';
import { setMode, setTheme, useMode, useTheme } from '@/lib/theme';
import { cn } from '@/lib/text';

type Variant = 'icon' | 'pill';

const ICON_BTN =
  'relative inline-flex h-11 min-w-11 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white';

/** Labelled two-option switch (mobile menu). */
function Pill<T extends string>({
  label,
  value,
  fallback,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T | null;
  fallback: T;
  options: ReadonlyArray<readonly [T, string, LucideIcon]>;
  onChange: (v: T) => void;
  className?: string;
}) {
  const current = value ?? fallback;
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-full border border-white/15 bg-white/5 p-1', className)}>
      {options.map(([v, text, Icon]) => {
        const on = current === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors',
              on ? 'bg-white text-neutral-900' : 'text-white/70 hover:text-white',
            )}
          >
            <Icon size={14} strokeWidth={1.75} />
            {text}
          </button>
        );
      })}
    </div>
  );
}

/** Vivid ↔ Professional. */
export default function ThemeToggle({ variant = 'icon', className }: { variant?: Variant; className?: string }) {
  const theme = useTheme();

  if (variant === 'pill') {
    return (
      <Pill
        label="Site style"
        value={theme}
        fallback="vivid"
        options={[
          ['vivid', 'Vivid', Sparkles],
          ['pro', 'Professional', Gem],
        ]}
        onChange={setTheme}
        className={className}
      />
    );
  }

  const pro = theme === 'pro';
  const label = pro ? 'Switch to vivid style' : 'Switch to professional style';
  return (
    <button type="button" onClick={() => setTheme(pro ? 'vivid' : 'pro')} aria-label={label} aria-pressed={pro} title={label} className={cn(ICON_BTN, className)}>
      {/* Both icons rendered; CSS picks one, so the right one shows before hydration too. */}
      <Gem size={17} strokeWidth={1.75} aria-hidden className="theme-icon-vivid" />
      <Sparkles size={17} strokeWidth={1.75} aria-hidden className="theme-icon-pro" />
    </button>
  );
}

/** Dark ↔ Light. */
export function ModeToggle({ variant = 'icon', className }: { variant?: Variant; className?: string }) {
  const mode = useMode();

  if (variant === 'pill') {
    return (
      <Pill
        label="Brightness"
        value={mode}
        fallback="dark"
        options={[
          ['dark', 'Dark', Moon],
          ['light', 'Light', Sun],
        ]}
        onChange={setMode}
        className={className}
      />
    );
  }

  const light = mode === 'light';
  const label = light ? 'Switch to dark mode' : 'Switch to light mode';
  return (
    <button type="button" onClick={() => setMode(light ? 'dark' : 'light')} aria-label={label} title={label} className={cn(ICON_BTN, className)}>
      <Sun size={18} strokeWidth={1.75} aria-hidden className="mode-icon-dark" />
      <Moon size={18} strokeWidth={1.75} aria-hidden className="mode-icon-light" />
    </button>
  );
}
