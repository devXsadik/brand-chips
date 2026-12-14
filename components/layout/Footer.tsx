import Link from 'next/link';
import { ArrowUp, ShieldCheck, Truck } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { SOCIALS } from '@/components/ui/SocialIcons';
import { formatBDT } from '@/lib/format';
import { titleCase } from '@/lib/seo';
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from '@/lib/pricing';
import Logo from './Logo';
import NewsletterForm from './NewsletterForm';

const COMPANY = [
  { label: 'Our story', href: '/#story' },
  { label: 'All flavours', href: '/#flavours' },
  { label: 'Your bag', href: '/cart' },
  { label: 'Track your order', href: '/track' },
  { label: 'FAQ', href: '/#faq' },
];
const PAYMENTS = ['Cash on delivery', 'bKash', 'Nagad', 'Rocket', 'Visa', 'Mastercard'];

function Heading({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/45">{children}</p>;
}

const linkClass =
  'group inline-flex items-center gap-2 text-[15px] text-white/75 transition-colors duration-300 hover:text-white';

export default function Footer({ flavours }: { flavours: Flavour[] }) {
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-white/10 bg-surface-3 text-white">
      {/* Soft glow in the current flavour's accent colour */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: 'var(--theme-accent, var(--accent))' }}
      />

      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        {/* Newsletter band */}
        <div className="grid gap-8 border-b border-white/10 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Heading>Newsletter</Heading>
            <h2 className="mt-4 font-display text-[clamp(40px,6vw,80px)] uppercase leading-[0.92]">
              New flavours drop
              <br />
              <span className="text-outline">here first.</span>
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="mb-4 max-w-md text-sm leading-relaxed text-white/60">
              One short email when a new flavour lands or a limited run starts. No spam, unsubscribe any time.
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* Link columns */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 md:py-16 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-10">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Thin-cut potato chips in seven bold flavours. Made in small batches, seasoned to the edge.
            </p>
            <ul className="mt-7 flex gap-2.5">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:bg-accent hover:text-on-accent"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Flavours">
            <Heading>Flavours</Heading>
            <ul className="mt-5 space-y-3">
              {flavours.map((f) => (
                <li key={f.id}>
                  <Link href={`/flavours/${f.slug}`} className={linkClass}>
                    <span aria-hidden className="size-2 rounded-full ring-1 ring-white/20" style={{ background: f.colors.bgFrom }} />
                    {titleCase(f.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <Heading>Company</Heading>
            <ul className="mt-5 space-y-3">
              {COMPANY.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <Heading>Delivery &amp; payment</Heading>
            <ul className="mt-5 space-y-4 text-sm text-white/65">
              <li className="flex gap-3">
                <Truck size={18} className="mt-0.5 shrink-0 text-white/80" aria-hidden />
                <span>
                  Delivery across Bangladesh for {formatBDT(DELIVERY_FEE)}.
                  <span className="block text-white/90">Free on orders of {formatBDT(FREE_DELIVERY_FROM)} or more.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-white/80" aria-hidden />
                <span>Secure checkout by SSLCommerz.</span>
              </li>
            </ul>
            <ul aria-label="Accepted payment methods" className="mt-5 flex flex-wrap gap-2">
              {PAYMENTS.map((p) => (
                <li
                  key={p}
                  className="rounded-md border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white/75"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Giant wordmark */}
      <p
        aria-hidden
        className="footer-wordmark pointer-events-none relative -mb-[0.16em] -mt-[0.12em] select-none pt-[0.08em] text-center font-display text-[25vw] uppercase leading-none"
      >
        CRUNCHO
      </p>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 bg-surface-3">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-5 py-6 text-xs text-white/45 md:flex-row md:items-center md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} CRUNCHO. All rights reserved.</p>
          <p>CRUNCHO is a fictional brand made for a design showcase.</p>
          <a
            href="#main"
            className="inline-flex items-center gap-2 self-start font-semibold uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white md:self-auto"
          >
            Back to top
            <span className="grid size-8 place-items-center rounded-full border border-white/15">
              <ArrowUp size={14} />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
