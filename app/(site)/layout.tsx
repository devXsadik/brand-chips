import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/ui/CartDrawer';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { FlavoursProvider } from '@/components/FlavoursProvider';
import MotionProvider from '@/components/MotionProvider';
import JsonLd from '@/components/seo/JsonLd';
import { getFlavours } from '@/lib/flavours.server';
import { organizationLd, websiteLd } from '@/lib/seo';

// Re-render at most once a minute; admin changes also revalidate immediately.
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const flavours = await getFlavours();
  return (
    <FlavoursProvider flavours={flavours}>
      <MotionProvider>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-white px-4 py-2 text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Navbar />
        {children}
        <Footer flavours={flavours} />
        <WhatsAppButton />
        <CartDrawer />
      </MotionProvider>
    </FlavoursProvider>
  );
}
