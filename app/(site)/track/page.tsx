import type { Metadata } from 'next';
import TrackForm from './TrackForm';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Check where your CRUNCHO order is with your order number and phone number.',
  robots: { index: false },
};

export default function TrackPage({ searchParams }: { searchParams: { order?: string } }) {
  return (
    <main id="main" className="min-h-[80vh] bg-[#0c0c0c] px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <div className="mx-auto max-w-[760px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50">Order status</p>
        <h1 className="mt-3 font-display text-[clamp(48px,8vw,96px)] uppercase leading-[0.9]">Track your order</h1>
        <p className="mt-4 max-w-md text-white/60">Enter the order number from your confirmation and the mobile number you ordered with.</p>
        <TrackForm initialOrder={(searchParams.order ?? '').slice(0, 40)} />
      </div>
    </main>
  );
}
