import { Flame } from 'lucide-react';
import type { SpiceLevel } from '@/data/flavours';
import { cn } from '@/lib/text';

const LABELS = ['No heat', 'Mild', 'Hot', 'Fiery'];

export default function SpiceMeter({ level, size = 16, showLabel = false, className }: { level: SpiceLevel; size?: number; showLabel?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)} aria-label={`Spice level: ${LABELS[level]} (${level} of 3)`} role="img">
      {[1, 2, 3].map((n) => (
        <Flame
          key={n}
          size={size}
          aria-hidden
          className={n <= level ? 'fill-current text-[#FF4A1C]' : 'text-current opacity-30'}
        />
      ))}
      {showLabel && <span className="ml-1.5 text-sm font-medium">{LABELS[level]}</span>}
    </span>
  );
}
