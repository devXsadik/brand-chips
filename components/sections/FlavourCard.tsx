'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { formatBDT } from '@/lib/format';
import { cn } from '@/lib/text';
import { tint } from '@/lib/theme';
import { useAddToCart } from '@/hooks/useAddToCart';
import PacketArt from '@/components/ui/PacketArt';
import SpiceMeter from '@/components/ui/SpiceMeter';
import Badge from '@/components/ui/Badge';

export default function FlavourCard({ flavour, className }: { flavour: Flavour; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const packetRef = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const { added, addToCart } = useAddToCart();
  const { bgFrom, bgTo, ring } = flavour.colors;

  // 3D tilt toward the pointer (max 10deg) + packet lift. Fine pointers only.
  useEffect(() => {
    const card = cardRef.current;
    const packet = packetRef.current;
    if (!card || !packet || reduced || window.matchMedia('(pointer: coarse)').matches) return;
    gsap.set(card, { transformPerspective: 900 });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      ry(nx * 10);
      rx(-ny * 10);
    };
    const enter = () =>
      gsap.to(packet, { y: -18, rotation: -4, scale: 1.04, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    const leave = () => {
      rx(0);
      ry(0);
      gsap.to(packet, { y: 0, rotation: 0, scale: 1, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', leave);
    return () => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointerleave', leave);
      gsap.killTweensOf([card, packet]);
    };
  }, [reduced]);

  const href = `/flavours/${flavour.slug}`;

  return (
    <article className={cn('group relative pt-[40%]', className)}>
      <div
        ref={cardRef}
        className="on-color relative flex flex-col rounded-[28px] px-5 pb-5 text-white shadow-2xl shadow-black/40"
        style={{ background: `radial-gradient(120% 80% at 50% 0%, ${tint(bgTo, 'hi')} 0%, ${tint(bgFrom)} 70%)` }}
      >
        {/* decoration + shine, clipped to the card */}
        <div aria-hidden className="card-shine pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
          <div
            className="absolute left-1/2 top-0 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
            style={{ background: tint(ring, 'hi') }}
          />
          <div
            className="absolute left-1/2 top-0 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30"
            style={{ background: tint(ring, 'hi') }}
          />
        </div>

        {flavour.bestseller && <Badge className="absolute left-4 top-4 z-20 shadow-md">Bestseller</Badge>}

        <Link
          ref={packetRef}
          href={href}
          aria-label={`View ${flavour.name}`}
          className="relative z-10 mx-auto -mt-[40%] block aspect-[2/3] w-[62%] drop-shadow-[0_18px_22px_rgba(0,0,0,0.35)]"
        >
          {flavour.packetImage ? (
            <Image src={flavour.packetImage} alt="" fill sizes="(max-width: 640px) 60vw, 20vw" className="object-contain" />
          ) : (
            <PacketArt flavour={flavour} />
          )}
        </Link>

        <div className="relative z-10 mt-4">
          <h3 className="font-display text-[26px] uppercase leading-[0.95] tracking-wide">
            <Link href={href} className="hover:underline hover:decoration-2 hover:underline-offset-4">
              {flavour.name}
            </Link>
          </h3>
          <div className="mt-2 flex items-center gap-3 text-sm text-white/85">
            <span>{flavour.weight}</span>
            <span aria-hidden className="size-1 rounded-full bg-white/50" />
            <SpiceMeter level={flavour.spiceLevel} size={15} />
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="font-display text-[28px] leading-none tracking-wide">{formatBDT(flavour.price)}</span>
            <button
              type="button"
              disabled={!flavour.inStock}
              onClick={() => {
                addToCart(flavour, 1, packetRef.current);
              }}
              aria-label={flavour.inStock ? `Add ${flavour.name} to cart` : `${flavour.name} is sold out`}
              className={cn(
                'inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-lg shadow-black/25 transition-[transform,background-color,color] duration-300 hover:scale-[1.04] active:scale-95 disabled:cursor-not-allowed disabled:bg-white/30 disabled:text-white/80 disabled:hover:scale-100',
                added ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900 hover:bg-neutral-900 hover:text-white',
              )}
            >
              {added ? <Check size={16} aria-hidden /> : <ShoppingBag size={16} aria-hidden />}
              {!flavour.inStock ? 'Sold out' : added ? 'Added' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
