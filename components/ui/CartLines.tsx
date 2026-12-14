'use client';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import { useFlavours } from '@/components/FlavoursProvider';
import { formatBDT } from '@/lib/format';
import { tint } from '@/lib/theme';
import { quote } from '@/lib/pricing';
import { useCart } from '@/store/cart';
import PacketArt from './PacketArt';
import QuantitySelector from './QuantitySelector';

export type CartLine = { flavour: Flavour; qty: number; total: number };

export function useCartLines() {
  const items = useCart((s) => s.items);
  const flavours = useFlavours();
  const lines: CartLine[] = items.flatMap((i) => {
    const flavour = flavours.find((f) => f.id === i.flavourId);
    return flavour ? [{ flavour, qty: i.qty, total: flavour.price * i.qty }] : [];
  });
  const subtotal = lines.reduce((n, l) => n + l.total, 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return { lines, subtotal, count, quote: quote(subtotal, count) };
}

export default function CartLines({ lines, onNavigate }: { lines: CartLine[]; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  return (
    <ul className="divide-y divide-white/10">
      {lines.map(({ flavour: f, qty, total }) => (
        <li key={f.id} className="flex gap-4 py-4">
          <Link
            href={`/flavours/${f.slug}`}
            onClick={onNavigate}
            aria-label={f.name}
            className="grid w-20 shrink-0 place-items-center rounded-2xl p-2"
            style={{ background: `radial-gradient(circle, ${tint(f.colors.bgTo, 'hi')}, ${tint(f.colors.bgFrom)})` }}
          >
            <span className="block aspect-[2/3] w-full">
              <PacketArt flavour={f} />
            </span>
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg uppercase leading-tight">{f.name}</p>
                <p className="text-xs text-white/60">
                  {f.weight} · {formatBDT(f.price)} each
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove(f.id)}
                aria-label={`Remove ${f.name}`}
                className="grid size-8 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="mt-auto flex items-center justify-between pt-3">
              <QuantitySelector size="sm" value={qty} onChange={(v) => setQty(f.id, v)} label={`Quantity of ${f.name}`} />
              <span className="font-semibold tabular-nums">{formatBDT(total)}</span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
