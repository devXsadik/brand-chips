'use client';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/text';

type Props = { value: number; onChange: (v: number) => void; min?: number; max?: number; size?: 'sm' | 'md'; label: string; className?: string };

export default function QuantitySelector({ value, onChange, min = 1, max = 99, size = 'md', label, className }: Props) {
  const btn = cn('grid place-items-center rounded-full transition-colors hover:bg-white/20 disabled:opacity-40', size === 'sm' ? 'size-8' : 'size-11');
  return (
    <div role="group" aria-label={label} className={cn('glass inline-flex items-center rounded-full p-1', className)}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Minus size={size === 'sm' ? 14 : 16} />
      </button>
      <span aria-live="polite" className={cn('text-center font-semibold tabular-nums', size === 'sm' ? 'w-7 text-sm' : 'w-10')}>
        {value}
      </span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus size={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  );
}
