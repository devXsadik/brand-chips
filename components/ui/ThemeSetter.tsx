'use client';
import { useIsoLayoutEffect, gsap } from '@/lib/gsap';
import { readableOn } from '@/lib/color';
import type { Flavour } from '@/data/flavours';

/** Applies a flavour's palette to the root CSS variables (navbar, buttons, drawer follow it). */
export default function ThemeSetter({ colors }: { colors: Flavour['colors'] }) {
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--on-accent', readableOn(colors.accent));
    gsap.to(root, {
      '--bg-from': colors.bgFrom,
      '--bg-to': colors.bgTo,
      '--ring': colors.ring,
      '--accent': colors.accent,
      '--text': colors.text,
      duration: 0.6,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }, [colors]);
  return null;
}
