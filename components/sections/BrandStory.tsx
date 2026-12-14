'use client';
import { useEffect, useRef, useState } from 'react';
import type { Flavour } from '@/data/flavours';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger, SplitText } from '@/lib/gsap';
import { cn } from '@/lib/text';
import { tint } from '@/lib/theme';
import PacketArt from '@/components/ui/PacketArt';

const BLOCKS = [
  {
    title: 'One pan, one potato',
    body: 'CRUNCHO started as a weekend experiment: one pan, a sack of potatoes and a family that refused to share. Every batch got a little thinner, a little crispier, a little louder.',
  },
  {
    title: 'Sliced thin, fried right',
    body: 'Every potato is sliced paper-thin and fried in small batches of sunflower oil, so each chip comes out golden, even and properly crisp from edge to edge.',
  },
  {
    title: 'Flavour, turned all the way up',
    body: 'Seasoning goes on twice: once while the chips are still hot, and again just before packing. That is how the flavour reaches every ridge and every corner.',
  },
  {
    title: 'Seven bags, one rule',
    body: 'From Classic Salted to Sweet Chilli, a flavour only gets a bag if it passes one test: the room goes quiet, then somebody reaches back in.',
  },
];

export default function BrandStory({ flavours }: { flavours: Flavour[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const shown = BLOCKS.map((_, i) => flavours[i % flavours.length]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: pin the packet panel while the story scrolls past it.
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: pinRef.current,
          pinSpacing: false,
        });
      });

      // The block crossing 60% of the viewport is "active" (swaps the packet).
      // Derived from the whole list's progress so fast scrolls never skip a state.
      const blocks = gsap.utils.toArray<HTMLElement>('.story-block');
      ScrollTrigger.create({
        trigger: blocks[0],
        endTrigger: blocks[blocks.length - 1],
        start: 'top 60%',
        end: 'bottom 60%',
        onUpdate: (self) => setActive(Math.min(blocks.length - 1, Math.floor(self.progress * blocks.length))),
      });

      // Text reveals line by line.
      gsap.utils.toArray<HTMLElement>('.story-block').forEach((block) => {
        const targets = block.querySelectorAll<HTMLElement>('.story-split');
        if (reduced) {
          gsap.from(targets, { autoAlpha: 0, duration: 0.5, scrollTrigger: { trigger: block, start: 'top 75%', once: true } });
          return;
        }
        gsap.from(block.querySelector('.story-num'), {
          autoAlpha: 0,
          x: -20,
          duration: 0.6,
          scrollTrigger: { trigger: block, start: 'top 75%', once: true },
        });
        targets.forEach((el, k) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 0.9,
                stagger: 0.09,
                delay: k * 0.15,
                ease: 'power4.out',
                scrollTrigger: { trigger: block, start: 'top 75%', once: true },
              }),
          });
        });
      });
    }, rootRef);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="story" aria-labelledby="story-title" className="relative bg-surface">
      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-2">
        {/* Pinned visual */}
        <div className="relative h-[70svh] lg:h-auto">
          <div ref={pinRef} className="flex h-full items-center justify-center p-4 md:p-8 lg:h-screen">
            <div className="on-color relative h-full w-full overflow-hidden rounded-[32px] lg:h-[82vh]">
              {shown.map((f, i) => (
                <div
                  key={i}
                  aria-hidden
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{
                    opacity: active === i ? 1 : 0,
                    background: `radial-gradient(circle at 50% 50%, ${tint(f.colors.bgTo, 'hi')} 0%, ${tint(f.colors.bgFrom)} 70%)`,
                  }}
                >
                  {[90, 66, 42].map((s) => (
                    <div
                      key={s}
                      className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ width: `${s}%`, background: tint(f.colors.ring, 'hi'), opacity: 0.18 }}
                    />
                  ))}
                </div>
              ))}
              {shown.map((f, i) => (
                <div
                  key={`p${i}`}
                  aria-hidden
                  className={cn(
                    'absolute left-1/2 top-1/2 aspect-[2/3] h-[72%] transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)]',
                    active === i ? 'opacity-100' : 'opacity-0',
                  )}
                  style={{
                    transform: `translate(-50%, -50%) rotate(${active === i ? -6 : i < active ? -30 : 24}deg) scale(${active === i ? 1 : 0.8})`,
                    filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.35))',
                  }}
                >
                  <PacketArt flavour={f} />
                </div>
              ))}
              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6">
                <p className="max-w-[60%] font-display text-lg uppercase leading-tight tracking-wide text-white/90 md:text-xl" aria-hidden>
                  {BLOCKS[active].title}
                </p>
                <div className="flex shrink-0 items-center gap-3" aria-hidden>
                  <span className="font-display text-lg tabular-nums tracking-wider text-white/90">
                    0{active + 1}
                    <span className="text-white/45"> / 0{BLOCKS.length}</span>
                  </span>
                  <span className="flex gap-1.5">
                    {BLOCKS.map((_, i) => (
                      <span key={i} className="h-1 w-6 overflow-hidden rounded-full bg-white/25">
                        <span className={cn('block h-full origin-left rounded-full bg-white transition-transform duration-700', i <= active ? 'scale-x-100' : 'scale-x-0')} />
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Story text */}
        <div className="px-6 pb-16 md:px-12 lg:py-[12vh]">
          <div className="pt-12 lg:pt-[10vh]">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/55">
              <span aria-hidden className="h-px w-8 bg-accent" />
              Our story
            </p>
            <h2 id="story-title" className="mt-5 font-display text-[clamp(44px,5vw,76px)] uppercase leading-[0.92]">
              Made loud,
              <br />
              <span className="text-white/40">bag by bag.</span>
            </h2>
            <p className="mt-5 max-w-[42ch] text-base leading-relaxed text-white/60">
              From a family kitchen to seven bold flavours: here is how every CRUNCHO bag gets made.
            </p>
          </div>
          <ol className="relative mt-4 lg:ml-1 lg:border-l lg:border-white/10">
            {BLOCKS.map((b, i) => (
              <li
                key={b.title}
                className={cn(
                  'story-block relative flex min-h-[48svh] flex-col justify-center py-10 transition-opacity duration-500 lg:min-h-[70vh] lg:pl-12',
                  active === i ? 'lg:opacity-100' : 'lg:opacity-35',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute -left-[5px] top-1/2 hidden h-[9px] w-[9px] -translate-y-1/2 rounded-full transition-[background-color,box-shadow] duration-500 lg:block',
                    active === i ? 'bg-accent shadow-[0_0_0_6px_rgba(255,255,255,0.08)]' : 'bg-white/25',
                  )}
                />
                <span className="story-num font-display text-2xl text-accent">0{i + 1}</span>
                <h3 className="story-split mt-3 font-display text-[clamp(36px,4.4vw,64px)] uppercase leading-[0.95]">{b.title}</h3>
                <p className="story-split mt-6 max-w-[46ch] text-base leading-relaxed text-white/75 md:text-lg">{b.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
