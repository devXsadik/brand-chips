import type { Metadata } from 'next';
import { XCircle } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Payment failed', robots: { index: false } };

export default function Page() {
  return (
    <main id="main" className="grid min-h-[80vh] place-items-center bg-[#0c0c0c] px-4 pb-24 pt-28">
      <div className="w-full max-w-lg rounded-3xl bg-white/5 p-8 text-center">
        <XCircle size={48} className="mx-auto text-[#FF8A80]" aria-hidden />
        <h1 className="mt-4 font-display text-5xl uppercase">Payment failed</h1>
        <p className="mt-3 text-white/70">Your payment did not go through and you have not been charged. Your bag is still saved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/checkout">Try again</ButtonLink>
          <ButtonLink href="/cart" variant="glass">
            View bag
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
