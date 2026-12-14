import type { Metadata } from 'next';
import CartView from './CartView';

export const metadata: Metadata = {
  title: 'Your bag',
  description: 'Review the flavours in your bag before checkout.',
  robots: { index: false },
};

export default function CartPage() {
  return (
    <main id="main" className="min-h-[80vh] bg-surface px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <CartView />
    </main>
  );
}
