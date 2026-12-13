import type { ReactNode } from 'react';
import { cn } from '@/lib/text';

export default function Badge({ children, tone = 'light', className }: { children: ReactNode; tone?: 'light' | 'glass' | 'danger'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em]',
        tone === 'light' && 'bg-white text-neutral-900',
        tone === 'glass' && 'glass text-white',
        tone === 'danger' && 'bg-neutral-900/80 text-white',
        className,
      )}
    >
      {children}
    </span>
  );
}
