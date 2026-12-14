import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="force-dark min-h-screen bg-[#0b0b0b] text-white">{children}</div>;
}
