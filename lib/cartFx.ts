'use client';
import { gsap } from '@/lib/gsap';

/** Fired after an item lands in the bag. The navbar listens: it shows itself, bounces the bag icon
 *  and announces the change to screen readers. */
export const CART_BUMP = 'cruncho:cart-bump';
export type CartBumpDetail = { name: string; qty: number };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function bump(detail: CartBumpDetail) {
  window.dispatchEvent(new CustomEvent<CartBumpDetail>(CART_BUMP, { detail }));
}

/**
 * "Fly to cart": a copy of `source` (usually the packet) shrinks along an arc into the navbar bag icon.
 * Call it right after adding to the store. Falls back to just the bump when motion is reduced
 * or the bag icon is not on screen.
 */
export function flyToCart(source: Element | null, detail: CartBumpDetail) {
  const target = document.querySelector<HTMLElement>('[data-cart-target]');
  if (!source || !target || reducedMotion()) {
    bump(detail);
    return;
  }
  const from = source.getBoundingClientRect();
  // The navbar may be hidden (scrolled away): ask it to come back, then aim at where the icon will be.
  window.dispatchEvent(new Event('cruncho:show-nav'));
  const to = target.getBoundingClientRect();
  const toY = to.top < 0 ? to.top + 120 : to.top;

  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('id');
  ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
    transform: 'none',
    zIndex: '9999',
    pointerEvents: 'none',
    visibility: 'visible',
    opacity: '1',
    filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.35))',
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = toY + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.08, Math.min(0.3, 28 / Math.max(from.width, from.height)));

  // x and y on different eases give a natural curved path.
  const tl = gsap.timeline({
    onComplete: () => {
      ghost.remove();
      bump(detail);
    },
  });
  tl.to(ghost, { scale: 1.08, rotation: -6, duration: 0.18, ease: 'power2.out', transformOrigin: '50% 50%' })
    .to(ghost, { x: dx, duration: 0.75, ease: 'power1.inOut' }, 0.15)
    .to(ghost, { y: dy, duration: 0.75, ease: 'back.in(1.4)' }, 0.15)
    .to(ghost, { scale: end, rotation: 18, duration: 0.75, ease: 'power2.in' }, 0.15)
    .to(ghost, { autoAlpha: 0, duration: 0.15, ease: 'none' }, 0.78);
}
