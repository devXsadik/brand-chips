'use client';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { cn } from '@/lib/text';

export function CarouselArrows({ onPrev, onNext, className }: { onPrev: () => void; onNext: () => void; className?: string }) {
  const btn =
    'glass grid size-11 place-items-center rounded-full text-white transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-white/20 active:scale-95 lg:size-12';
  return (
    <div className={cn('flex gap-2 md:gap-3', className)}>
      <button type="button" aria-label="Previous flavour" onClick={onPrev} className={btn}>
        <ArrowLeft size={20} />
      </button>
      <button type="button" aria-label="Next flavour" onClick={onNext} className={btn}>
        <ArrowRight size={20} />
      </button>
    </div>
  );
}

type DotsProps = { flavours: Flavour[]; index: number; onSelect: (i: number) => void; className?: string };

export function CarouselDots({ flavours, index, onSelect, className }: DotsProps) {
  return (
    <ul className={cn('flex flex-col gap-1', className)} aria-label="Choose a flavour">
      {flavours.map((f, i) => {
        const active = i === index;
        return (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Show ${f.name}`}
              aria-current={active ? 'true' : undefined}
              className="group flex items-center gap-3 py-1.5"
            >
              <span
                className={cn(
                  'h-[2px] origin-left rounded-full bg-white transition-all duration-500',
                  active ? 'w-10 opacity-100' : 'w-4 opacity-50 group-hover:w-6 group-hover:opacity-80',
                )}
              />
              <span
                className={cn(
                  'text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity duration-300',
                  active ? 'opacity-100' : 'opacity-50 group-hover:opacity-80',
                )}
              >
                {f.shortName}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
