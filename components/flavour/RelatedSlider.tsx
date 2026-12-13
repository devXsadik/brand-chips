'use client';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import FlavourCard from '@/components/sections/FlavourCard';

export default function RelatedSlider({ flavours }: { flavours: Flavour[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  const btn = 'glass grid size-11 place-items-center rounded-full transition-colors hover:bg-white/20';

  return (
    <section aria-labelledby="related-title" className="bg-[#0c0c0c] pb-24 md:pb-32">
      <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-4 px-4 md:px-8">
        <h2 id="related-title" className="font-display text-[clamp(40px,6vw,80px)] uppercase leading-[0.9]">
          You may also like
        </h2>
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)} className={btn}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" aria-label="Scroll right" onClick={() => scroll(1)} className={btn}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <ul
        ref={trackRef}
        className="no-scrollbar mx-auto mt-6 flex max-w-[1400px] snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-6 pt-8 md:scroll-px-8 md:px-8"
      >
        {flavours.map((f) => (
          <li key={f.id} className="w-[76vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-3*20px)/4)]">
            <FlavourCard flavour={f} />
          </li>
        ))}
      </ul>
    </section>
  );
}
