const pad = (v: number) => String(v).padStart(2, '0');

function Digit({ value, delay }: { value: number; delay: number }) {
  return (
    <span className="relative inline-block h-[1.08em] overflow-hidden">
      <span
        className="flex flex-col transition-transform duration-[600ms] ease-[cubic-bezier(.65,0,.35,1)]"
        style={{ transform: `translateY(-${value * 10}%)`, transitionDelay: `${delay}s` }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[1.08em] leading-[1.08em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Odometer style counter. Pure CSS transitions so the server-rendered number is already correct. */
export default function SlideCounter({ current, total }: { current: number; total: number }) {
  return (
    // Desktop: a large outlined index on the right edge, BEHIND the packets (z-5), so the out-of-focus
    // neighbour packet layers over it like a magazine spread. Smaller screens: compact, top right.
    <div
      aria-hidden
      className="pointer-events-none absolute right-4 top-[72px] z-30 flex select-none flex-col items-end md:right-8 md:top-[88px] lg:right-[3.5vw] lg:top-1/2 lg:z-[5] lg:-translate-y-1/2"
    >
      <span className="mb-3 hidden items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.4em] text-white/70 lg:flex">
        Flavour
        <span className="h-px w-10 bg-white/50" />
      </span>
      <div className="flex items-end gap-2">
        <div className="text-outline hero-counter flex font-display text-[48px] leading-none opacity-60 md:text-[64px] lg:text-[clamp(110px,10vw,180px)] lg:opacity-70">
          {pad(current)
            .split('')
            .map((d, i) => (
              <Digit key={i} value={Number(d)} delay={i * 0.06} />
            ))}
        </div>
        <span className="mb-[0.4em] font-display text-sm tracking-wider text-white/80 md:text-base lg:mb-[0.6em] lg:text-2xl">/{pad(total)}</span>
      </div>
    </div>
  );
}
