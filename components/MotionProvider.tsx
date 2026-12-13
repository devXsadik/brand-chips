'use client';
import { LazyMotion } from 'framer-motion';

const loadFeatures = () => import('@/lib/motion/features').then((m) => m.default);

/** Storefront components use `m.*` (not `motion.*`); the features (incl. layout animations) load after hydration. */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
