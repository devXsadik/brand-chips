'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { Flavour } from '@/data/flavours';

const Ctx = createContext<Flavour[]>([]);

/** Live flavours from the database, available to client components (cart, drawer). */
export function FlavoursProvider({ flavours, children }: { flavours: Flavour[]; children: ReactNode }) {
  return <Ctx.Provider value={flavours}>{children}</Ctx.Provider>;
}

export const useFlavours = () => useContext(Ctx);
