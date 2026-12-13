'use client';
import { useEffect, useRef, useState } from 'react';
import type { Flavour } from '@/data/flavours';
import { flyToCart } from '@/lib/cartFx';
import { titleCase } from '@/lib/seo';
import { useCart } from '@/store/cart';

/** Adds to the bag without opening the drawer: the packet flies to the navbar bag and the
 *  button shows "Added" for a moment. The drawer only opens from the navbar bag icon. */
export function useAddToCart() {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const addToCart = (flavour: Flavour, qty = 1, source?: Element | null) => {
    add(flavour.id, qty);
    flyToCart(source ?? null, { name: titleCase(flavour.name), qty });
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  return { added, addToCart };
}
