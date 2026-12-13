'use client';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

// Digits only, with country code: 8801XXXXXXXXX. Unset = the button is hidden.
const NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
const TEXT = encodeURIComponent("Hi CRUNCHO! I'd like to order some chips.");

export default function WhatsAppButton() {
  const pathname = usePathname();
  // Keep checkout and order pages free of distractions.
  if (!NUMBER || pathname.startsWith('/checkout')) return null;
  return (
    <a
      href={`https://wa.me/${NUMBER}?text=${TEXT}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp (opens in a new tab)"
      className="group fixed bottom-[max(20px,env(safe-area-inset-bottom))] right-5 z-40 flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 text-[#062A14] shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition-[gap,padding,transform] duration-300 hover:-translate-y-0.5 hover:gap-2.5 hover:pr-5 focus-visible:gap-2.5 focus-visible:pr-5 md:right-7"
    >
      <MessageCircle size={24} strokeWidth={2.2} aria-hidden className="shrink-0" />
      <span className="max-w-0 whitespace-nowrap text-sm font-bold transition-[max-width] duration-300 group-hover:max-w-[160px] group-focus-visible:max-w-[160px]">
        Order on WhatsApp
      </span>
    </a>
  );
}
