'use client';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = { flavourId: string; qty: number };

type CartState = {
  items: CartItem[];
  add: (flavourId: string, qty?: number) => void;
  setQty: (flavourId: string, qty: number) => void;
  remove: (flavourId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (flavourId, qty = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.flavourId === flavourId);
          return {
            items: found
              ? s.items.map((i) => (i.flavourId === flavourId ? { ...i, qty: i.qty + qty } : i))
              : [...s.items, { flavourId, qty }],
          };
        }),
      setQty: (flavourId, qty) =>
        set((s) => ({
          items: qty <= 0
            ? s.items.filter((i) => i.flavourId !== flavourId)
            : s.items.map((i) => (i.flavourId === flavourId ? { ...i, qty } : i)),
        })),
      remove: (flavourId) => set((s) => ({ items: s.items.filter((i) => i.flavourId !== flavourId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'cruncho-cart',
      // v1 carts held numeric flavour ids from the old database; they cannot be matched any more.
      version: 2,
      migrate: () => ({ items: [] }) as unknown as CartState,
    },
  ),
);

/** Item count that is 0 on the server and on first paint, avoiding a hydration mismatch. */
export function useCartCount() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? count : 0;
}
