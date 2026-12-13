'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { ExternalLink, LayoutDashboard, LogOut, Mail, Package, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/text';

const LINKS = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true },
  { href: '/admin/flavours', label: 'Flavours', Icon: Package },
  { href: '/admin/orders', label: 'Orders', Icon: ShoppingCart },
  { href: '/admin/subscribers', label: 'Subscribers', Icon: Mail },
];

export default function AdminNav({ email }: { email: string }) {
  const path = usePathname();
  return (
    <aside className="border-b border-white/10 bg-[#111] md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 p-4 md:flex-col md:items-stretch md:p-5">
        <Link href="/admin" className="font-display text-2xl tracking-wider">
          CRUNCHO <span className="align-middle text-xs font-sans font-semibold tracking-normal text-white/50">admin</span>
        </Link>
        <nav aria-label="Admin" className="flex gap-1 md:mt-6 md:flex-col">
          {LINKS.map(({ href, label, Icon, exact }) => {
            const active = exact ? path === href : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                  active ? 'bg-white text-neutral-900' : 'text-white/70 hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon size={17} aria-hidden />
                <span className="max-sm:sr-only">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="hidden border-t border-white/10 p-5 text-sm md:absolute md:inset-x-0 md:bottom-0 md:block">
        <Link href="/" target="_blank" className="flex items-center gap-2 text-white/60 hover:text-white">
          <ExternalLink size={15} aria-hidden /> View site
        </Link>
        <p className="mt-4 truncate text-xs text-white/40">{email}</p>
        <button type="button" onClick={() => signOut({ callbackUrl: '/admin/login' })} className="mt-2 flex items-center gap-2 text-white/70 hover:text-white">
          <LogOut size={15} aria-hidden /> Sign out
        </button>
      </div>
    </aside>
  );
}
