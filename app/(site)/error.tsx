'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-6 pt-24 text-center">
      <div>
        <h1 className="font-display text-[clamp(40px,7vw,80px)] uppercase leading-[0.95]">Something went crunch</h1>
        <p className="mx-auto mt-4 max-w-md text-white/75">
          We couldn&apos;t load this page. Please try again in a moment.
          {error.digest && <span className="mt-2 block text-xs text-white/40">Reference: {error.digest}</span>}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={buttonClass('white')}>
            <RotateCcw size={16} /> Try again
          </button>
          <Link href="/" className={buttonClass('glass')}>
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
