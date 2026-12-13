'use client';
import { useId } from 'react';

export const CHIP_PATH =
  'M12 52 C8 26 38 8 66 10 C94 12 114 32 108 56 C102 80 70 92 42 86 C22 82 14 70 12 52 Z';

const DOTS: Array<[number, number, number]> = [
  [34, 40, 2.4], [52, 30, 1.8], [70, 44, 2.6], [88, 36, 1.6], [46, 62, 2],
  [64, 70, 1.6], [82, 60, 2.2], [28, 58, 1.5], [58, 52, 1.4], [96, 52, 1.6],
];

/** Placeholder single chip. Used until a real /public/chips/*.png exists. */
export default function ChipArt({ seasoning, className }: { seasoning: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden focusable="false">
      <defs>
        <radialGradient id={`cg${id}`} cx="42%" cy="36%" r="72%">
          <stop offset="0" stopColor="#FFEAA8" />
          <stop offset=".55" stopColor="#F5BB45" />
          <stop offset="1" stopColor="#C77A1A" />
        </radialGradient>
      </defs>
      <path d={CHIP_PATH} fill={`url(#cg${id})`} stroke="#A9600F" strokeOpacity=".45" strokeWidth="1.5" />
      <path d="M24 44 C42 32 72 28 98 38" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M26 62 C46 52 76 52 100 58" stroke="#9A560E" strokeOpacity=".22" strokeWidth="3" fill="none" strokeLinecap="round" />
      {DOTS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={seasoning} opacity=".85" />
      ))}
    </svg>
  );
}
