import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <main
      id="main"
      className="relative grid min-h-[100svh] place-items-center overflow-hidden px-6 text-center"
      style={{ background: 'radial-gradient(circle at 50% 45%, #f5b400 0%, #c77a00 50%, #5a3600 100%)' }}
    >
      <p aria-hidden className="text-outline pointer-events-none absolute select-none font-display text-[42vw] leading-none opacity-25">
        404
      </p>
      <div className="relative">
        <Link href="/" className="font-display text-2xl tracking-wider">
          CRUNCHO
        </Link>
        <h1 className="mt-6 font-display text-[clamp(44px,8vw,96px)] uppercase leading-[0.95]">This bag is empty</h1>
        <p className="mx-auto mt-4 max-w-md text-white">The page you were looking for has been eaten, or never existed.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass('white')}>
            Back home
          </Link>
          <Link href="/#flavours" className={buttonClass('dark')}>
            See all flavours
          </Link>
        </div>
      </div>
    </main>
  );
}
