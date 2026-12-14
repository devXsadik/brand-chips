'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { AnimatePresence, m, type Variants } from 'framer-motion';
import { X } from 'lucide-react';
import { SOCIALS } from '@/components/ui/SocialIcons';
import ThemeToggle, { ModeToggle } from '@/components/ui/ThemeToggle';
import Logo from './Logo';
import { NAV_LINKS } from './nav-links';

const list: Variants = {
  open: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
  closed: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};
const item: Variants = {
  open: { y: 0, opacity: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  closed: { y: 60, opacity: 0, transition: { duration: 0.25 } },
};

export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="on-color fixed inset-0 z-[60] flex flex-col overflow-hidden bg-bg-from lg:hidden"
          initial={{ clipPath: 'circle(0px at 92% 36px)' }}
          animate={{ clipPath: 'circle(2400px at 92% 36px)' }}
          exit={{ clipPath: 'circle(0px at 92% 36px)' }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <div aria-hidden className="pointer-events-none absolute -right-[30vw] top-[30%] size-[110vw] rounded-full bg-bg-to opacity-30" />
          <div aria-hidden className="pointer-events-none absolute -right-[10vw] top-[42%] size-[70vw] rounded-full bg-bg-to opacity-40" />

          <div className="relative flex h-16 items-center justify-between px-4 md:h-20 md:px-8">
            <Logo onClick={onClose} />
            <button
              ref={closeRef}
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className="glass grid size-10 place-items-center rounded-full md:size-11"
            >
              <X size={20} />
            </button>
          </div>

          <m.ul variants={list} initial="closed" animate="open" exit="closed" className="relative mt-8 flex-1 px-6 md:px-10">
            {NAV_LINKS.map((l, i) => (
              <li key={l.label} className="overflow-hidden">
                <m.div variants={item}>
                  <Link
                    href={l.href}
                    onClick={onClose}
                    className="group flex items-baseline gap-4 py-1 font-display text-[clamp(48px,15vw,96px)] uppercase leading-[1.05] text-white"
                  >
                    <span className="font-sans text-sm font-semibold text-white/60">0{i + 1}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-2">{l.label}</span>
                  </Link>
                </m.div>
              </li>
            ))}
          </m.ul>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.5 } }}
            exit={{ opacity: 0 }}
            className="relative px-6 pb-5 md:px-10"
          >
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">Theme</p>
            <div className="flex flex-wrap gap-2">
              <ThemeToggle variant="pill" />
              <ModeToggle variant="pill" />
            </div>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6 } }}
            exit={{ opacity: 0 }}
            className="relative flex items-center justify-between gap-4 px-6 pb-[max(24px,env(safe-area-inset-bottom))] md:px-10"
          >
            <Link
              href="/#shop"
              onClick={onClose}
              className="inline-flex h-12 items-center rounded-full bg-accent px-7 font-semibold text-on-accent shadow-lg"
            >
              Order Now
            </Link>
            <div className="flex gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a key={label} href={href} aria-label={label} className="glass grid size-10 place-items-center rounded-full">
                  <Icon />
                </a>
              ))}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
