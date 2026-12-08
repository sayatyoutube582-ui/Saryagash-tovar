import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="SAYAT ERSAG BUSINESS">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sage-600 to-sage-800 text-white shadow-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M5 19c0-8 6-13 14-14-1 8-6 14-14 14Z" />
          <path d="M5 19 13 11" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-gold-500 ring-2 ring-white" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-serif text-[17px] font-semibold tracking-wide text-ink">SAYAT ERSAG</span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-600">Business</span>
        </span>
      )}
    </Link>
  );
}
