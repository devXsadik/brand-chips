'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, ChevronRight, ShoppingBag } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { useBreakpoint } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { formatBDT } from '@/lib/format';
import { useAddToCart } from '@/hooks/useAddToCart';
import SunburstBackground from '@/components/hero/SunburstBackground';
import FloatingChips from '@/components/hero/FloatingChips';
import PacketArt from '@/components/ui/PacketArt';
import SpiceMeter from '@/components/ui/SpiceMeter';
import QuantitySelector from '@/components/ui/QuantitySelector';
import Badge from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function FlavourHero({ flavour }: { flavour: Flavour }) {
  const rootRef = useRef<HTMLElement>(null);
  const packetRef = useRef<HTMLDivElement>(null);
  const [qty, setQty] = useState(1);
  const reduced = useReducedMotion();
  const bp = useBreakpoint();
  const { added, addToCart } = useAddToCart();
  const { bgFrom, bgTo, ring, accent, text } = flavour.colors;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const p = packetRef.current;
      gsap.fromTo(p, { autoAlpha: 0, scale: 0.8, y: 60 }, { autoAlpha: 1, scale: 1, y: 0, duration: reduced ? 0.4 : 1.1, ease: 'power3.out' });
      gsap.fromTo('.fh-reveal', { autoAlpha: 0, y: reduced ? 0 : 30 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, delay: 0.2, ease: 'power3.out' });
      if (reduced) return;
      // "Rotating" packet: a slow 3D turn either side plus a gentle float.
      gsap.set(p, { transformPerspective: 1100 });
      gsap.fromTo(p, { rotationY: -24 }, { rotationY: 24, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to('.fh-float', { y: -14, rotation: 2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  // Local colour vars so the page is already in this flavour's colours on first paint.
  const vars = { '--bg-from': bgFrom, '--bg-to': bgTo, '--ring': ring, '--accent': accent, '--text': text } as CSSProperties;

  return (
    <section ref={rootRef} aria-labelledby="flavour-title" className="on-color relative overflow-hidden bg-bg-from" style={vars}>
      <div className="mx-auto grid min-h-[100svh] max-w-[1400px] lg:grid-cols-2">
        <div className="flavour-stage relative h-[62svh] min-h-[420px] lg:h-auto">
          <SunburstBackground reduced={reduced} contained={false} />
          <FloatingChips flavour={flavour} index={0} bp={bp} reduced={reduced} />
          <div className="absolute left-1/2 top-[54%] z-20 aspect-[2/3] h-[64%] -translate-x-1/2 -translate-y-1/2 lg:top-1/2 lg:h-[66vh]">
            <div className="fh-float relative h-full w-full">
              <div ref={packetRef} className="relative h-full w-full" data-intro>
                {flavour.packetImage ? (
                  <Image src={flavour.packetImage} alt={`${flavour.name} packet`} fill priority sizes="(max-width: 1024px) 60vw, 30vw" className="object-contain" />
                ) : (
                  <PacketArt flavour={flavour} />
                )}
              </div>
            </div>
            <span aria-hidden className="absolute -bottom-[4%] left-[12%] h-[7%] w-[76%] rounded-full bg-black/40 blur-xl" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col justify-center px-5 pb-16 pt-6 md:px-10 lg:py-28 lg:pl-4 lg:pr-12">
          <nav aria-label="Breadcrumb" className="fh-reveal text-xs font-medium uppercase tracking-[0.2em] text-white/75" data-intro>
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/#flavours" className="hover:text-white">
                  Flavours
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight size={12} />
              </li>
              <li aria-current="page" className="text-white">
                {flavour.shortName}
              </li>
            </ol>
          </nav>
          <div className="fh-reveal mt-5 flex flex-wrap gap-2" data-intro>
            {flavour.bestseller && <Badge>Bestseller</Badge>}
            <Badge tone={flavour.inStock ? 'glass' : 'danger'}>{flavour.inStock ? 'In stock' : 'Sold out'}</Badge>
          </div>
          <h1 id="flavour-title" className="fh-reveal hero-title mt-4 font-display text-[clamp(52px,8vw,124px)] uppercase leading-[0.88] text-title" data-intro>
            {flavour.name}
          </h1>
          <p className="fh-reveal mt-5 text-lg font-medium text-white md:text-xl" data-intro>
            {flavour.tagline}
          </p>
          <p className="fh-reveal mt-3 max-w-[52ch] leading-relaxed text-white/85" data-intro>
            {flavour.description}
          </p>

          <dl className="fh-reveal mt-8 grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/20" data-intro>
            {[
              { k: 'Price', v: <span className="font-display text-2xl">{formatBDT(flavour.price)}</span> },
              { k: 'Weight', v: <span className="font-display text-2xl">{flavour.weight}</span> },
              { k: 'Spice', v: <SpiceMeter level={flavour.spiceLevel} size={18} /> },
            ].map((d) => (
              <div key={d.k} className="flex flex-col gap-1 bg-black/15 px-4 py-3 backdrop-blur-sm">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">{d.k}</dt>
                <dd className="flex h-8 items-center">{d.v}</dd>
              </div>
            ))}
          </dl>

          <div className="fh-reveal mt-8 flex flex-wrap items-center gap-3" data-intro>
            <QuantitySelector value={qty} onChange={setQty} label="Quantity" />
            <Button
              size="lg"
              disabled={!flavour.inStock}
              onClick={() => {
                addToCart(flavour, qty, packetRef.current);
                setQty(1);
              }}
            >
              {added ? <Check size={18} aria-hidden /> : <ShoppingBag size={18} aria-hidden />}
              {added ? 'Added to your bag' : `Add to cart · ${formatBDT(flavour.price * qty)}`}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
