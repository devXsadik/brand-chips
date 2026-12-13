'use client';
import type { ReactNode } from 'react';
import { SOCIALS } from '@/components/ui/SocialIcons';

type Props = {
  /** Prev/next buttons: bottom-left below lg, right-aligned on desktop. */
  controls?: ReactNode;
};

export default function BottomBar({ controls }: Props) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-40 flex h-16 items-center gap-4 px-4 md:h-20 md:px-8 lg:px-10">
      <ul className="hidden items-center gap-2 lg:flex">
        {SOCIALS.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <Icon />
            </a>
          </li>
        ))}
      </ul>

      <div className="ml-auto">{controls}</div>
    </div>
  );
}
