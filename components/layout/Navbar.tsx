'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowUpRight, Menu, ShoppingBag } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCartCount } from '@/store/cart';
import { useUI } from '@/store/ui';
import { cn } from '@/lib/text';
import { gsap } from '@/lib/gsap';
import { CART_BUMP, type CartBumpDetail } from '@/lib/cartFx';
import ThemeToggle, { ModeToggle } from '@/components/ui/ThemeToggle';
import Logo from './Logo';
import MobileMenu from './MobileMenu';
import { NAV_LINKS } from './nav-links';

const EASE = 'ease-[cubic-bezier(.22,1,.36,1)]';

/**
 * Top of page: transparent, full width. After scrolling: a floating dark capsule that reads over any colour.
 * Hides while scrolling down, comes back on the first scroll up.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState('Home');
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const count = useCartCount();
  const openCart = useUI((s) => s.openCart);
  const cartOpen = useUI((s) => s.cartOpen);
  const pathname = usePathname();

  // Active link: by route on inner pages, by section in view on the home page.
  useEffect(() => {
    if (pathname.startsWith('/flavours')) return setActive('Flavours');
    if (pathname !== '/') return setActive('');
    const sections: Array<[string, string]> = [
      ['home', 'Home'],
      ['flavours', 'Flavours'],
      ['story', 'Story'],
      ['faq', 'FAQ'],
      ['contact', 'Contact'],
    ];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(sections.find(([id]) => id === e.target.id)?.[1] ?? 'Home');
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      const dy = y - lastY.current;
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > 320);
        lastY.current = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Add-to-cart feedback: come back into view, bounce the bag, pop the badge, announce it.
  const bagRef = useRef<HTMLButtonElement>(null);
  const [badgeKey, setBadgeKey] = useState(0);
  const [announce, setAnnounce] = useState('');
  useEffect(() => {
    const showNav = () => setHidden(false);
    const onBump = (e: Event) => {
      const { name, qty } = (e as CustomEvent<CartBumpDetail>).detail;
      setHidden(false);
      setBadgeKey((k) => k + 1);
      setAnnounce(`${qty > 1 ? `${qty} × ` : ''}${name} added to your bag.`);
      if (bagRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          bagRef.current,
          { scale: 1, rotation: 0 },
          {
            keyframes: [
              { scale: 1.28, rotation: -12, duration: 0.14, ease: 'power2.out' },
              { scale: 0.92, rotation: 8, duration: 0.14, ease: 'power2.inOut' },
              { scale: 1, rotation: 0, duration: 0.35, ease: 'elastic.out(1, 0.4)' },
            ],
          },
        );
      }
    };
    window.addEventListener('cruncho:show-nav', showNav);
    window.addEventListener(CART_BUMP, onBump);
    return () => {
      window.removeEventListener('cruncho:show-nav', showNav);
      window.removeEventListener(CART_BUMP, onBump);
    };
  }, []);

  const show = !hidden || menuOpen || cartOpen;
  // At the top of the home and flavour pages the bar floats over a full-colour hero: keep white text
  // there in light mode too. Scrolled, it becomes a capsule in the page's own surface colour.
  const overHero = !scrolled && (pathname === '/' || pathname.startsWith('/flavours/'));

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-transform duration-500',
          EASE,
          overHero && 'on-color',
          !show && '-translate-y-[130%]',
        )}
        // Keyboard users tabbing into the header always see it.
        onFocusCapture={() => setHidden(false)}
      >
        <div
          className={cn(
            'mx-auto transition-[max-width,padding,margin] duration-500',
            EASE,
            scrolled ? 'mt-3 max-w-[1160px] px-3 md:mt-4' : 'mt-0 max-w-[1680px] px-0',
          )}
        >
          <nav
            aria-label="Main"
            className={cn(
              'relative flex items-center justify-between border transition-[height,padding,background-color,border-color,box-shadow,border-radius] duration-500',
              EASE,
              scrolled
                ? 'nav-capsule h-14 rounded-full border-white/10 pl-4 pr-2 md:h-[60px] md:pl-5'
                : 'h-16 rounded-none border-transparent px-4 md:h-20 md:px-8 lg:px-10',
            )}
          >
            <Logo />

            <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
              {NAV_LINKS.map((l) => {
                const isActive = active === l.label;
                return (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      onClick={() => setActive(l.label)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'group relative block py-2 text-[12px] font-medium uppercase tracking-[0.2em] transition-colors duration-300',
                        isActive ? 'text-white' : 'text-white/70 hover:text-white',
                      )}
                    >
                      {l.label}
                      {isActive ? (
                        <m.span
                          layoutId="nav-underline"
                          className="absolute inset-x-0 -bottom-0.5 h-px bg-white"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        />
                      ) : (
                        <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-white/50 transition-transform duration-300 group-hover:scale-x-100" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-1 md:gap-2">
              <ModeToggle />
              <ThemeToggle />
              <button
                ref={bagRef}
                type="button"
                data-cart-target
                onClick={openCart}
                aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
                className="relative grid size-11 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ShoppingBag size={19} strokeWidth={1.75} />
                {count > 0 && (
                  <span
                    key={badgeKey}
                    className={cn(
                      'absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-on-accent',
                      badgeKey > 0 && 'badge-pop',
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
              <p className="sr-only" role="status" aria-live="polite">
                {announce}
              </p>
              <Link
                href="/#shop"
                className="group hidden h-11 items-center gap-1.5 rounded-full bg-white pl-5 pr-4 text-[13px] font-semibold text-neutral-900 shadow-[0_8px_24px_-10px_rgba(0,0,0,.5)] transition-colors duration-300 hover:bg-accent hover:text-on-accent md:inline-flex"
              >
                Order now
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen(true)}
                className="grid size-11 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
              >
                <Menu size={21} strokeWidth={1.75} />
              </button>
            </div>
          </nav>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
