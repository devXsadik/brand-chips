import Link from 'next/link';
import { Plus } from 'lucide-react';
import JsonLd from '@/components/seo/JsonLd';
import { formatBDT } from '@/lib/format';
import { BUNDLE_MIN_QTY, BUNDLE_PERCENT, DELIVERY_FEE, FREE_DELIVERY_FROM } from '@/lib/pricing';

// Answers use the live pricing rules, so they never contradict checkout.
export const FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Where do you deliver, and how long does it take?',
    a: 'We deliver to all 64 districts of Bangladesh. Inside Dhaka most orders arrive in 1–2 days; outside Dhaka allow 2–4 days.',
  },
  {
    q: 'How much is delivery?',
    a: `A flat ${formatBDT(DELIVERY_FEE)} anywhere in Bangladesh, and free on orders of ${formatBDT(FREE_DELIVERY_FROM)} or more (after any discount).`,
  },
  {
    q: 'Can I pay cash on delivery?',
    a: 'Yes. Choose "Cash on delivery" at checkout and pay the rider when your bag arrives. You can also pay online with bKash, Nagad, Rocket or a Visa/Mastercard card via SSLCommerz.',
  },
  {
    q: 'Is there a discount for buying more?',
    a: `Mix & match: put any ${BUNDLE_MIN_QTY} or more bags in your cart, any flavours, and ${BUNDLE_PERCENT}% comes off the whole order automatically.`,
  },
  {
    q: 'How do I track my order?',
    a: 'Use the order number from your confirmation page together with the mobile number you ordered with on the Track order page.',
  },
  {
    q: 'What if my bag arrives damaged?',
    a: 'Tell us within 48 hours with your order number and a photo, and we will send a replacement or refund you. No arguments.',
  },
  {
    q: 'Do your chips contain allergens?',
    a: 'Every flavour page lists the full ingredients and any major allergens (for example milk in Cheddar & Sour Cream). All flavours are made in a kitchen that also handles milk.',
  },
];

export default function FAQ() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 bg-[#0c0c0c] px-4 py-20 md:px-8 md:py-28">
      <JsonLd data={ld} />
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/55">
            <span aria-hidden className="h-px w-8 bg-accent" />
            FAQ
          </p>
          <h2 id="faq-title" className="mt-5 font-display text-[clamp(44px,5vw,76px)] uppercase leading-[0.92]">
            Good
            <br />
            <span className="text-white/40">questions.</span>
          </h2>
          <p className="mt-5 max-w-sm text-white/60">
            Delivery, payment and everything in between. Still stuck?{' '}
            <Link href="#contact" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
              Get in touch
            </Link>
            .
          </p>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {FAQS.map((f, i) => (
            <details key={f.q} className="faq group" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left text-lg font-semibold transition-colors hover:text-white md:text-xl [&::-webkit-details-marker]:hidden">
                <span className="text-white/90 group-open:text-white">{f.q}</span>
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:border-transparent group-open:bg-white group-open:text-neutral-900"
                >
                  <Plus size={17} />
                </span>
              </summary>
              <p className="faq-answer max-w-[62ch] pb-7 pr-14 leading-relaxed text-white/65">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
