import Link from 'next/link';

export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} aria-label="Cruncho home" className="group flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-full bg-accent text-on-accent shadow-md transition-transform duration-300 group-hover:rotate-12 md:size-10">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="currentColor">
          <path d="M3 13c-.3-3.5 3-7 7.6-7.2C15.7 5.6 21 8 20.8 12.4c-.2 4.6-4.7 6.8-9 6.6C6.5 18.8 3.3 16.5 3 13Z" />
        </svg>
      </span>
      <span className="font-display text-2xl tracking-wider text-white md:text-[28px]">CRUNCHO</span>
    </Link>
  );
}
