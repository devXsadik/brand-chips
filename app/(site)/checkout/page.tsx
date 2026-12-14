import type { Metadata } from 'next';
import CheckoutForm from './CheckoutForm';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default function CheckoutPage() {
  return (
    <main id="main" className="min-h-[80vh] bg-surface px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <CheckoutForm />
    </main>
  );
}
