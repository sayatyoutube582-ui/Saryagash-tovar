"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { LangSwitcher } from "./LangSwitcher";

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useT();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close menu on navigation
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-sage-50 lg:hidden"
        onClick={() => setOpen(true)}
        aria-label={t.nav.menu}
        aria-expanded={open}
      >
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col bg-white p-6 shadow-lift">
            <div className="mb-6 flex items-center justify-between">
              <LangSwitcher />
              <button type="button" onClick={() => setOpen(false)} aria-label={t.common.close} className="rounded-full p-2 hover:bg-sage-50">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form action="/catalog" className="mb-6">
              <input name="q" className="input" placeholder={t.common.searchPlaceholder} aria-label={t.common.search} />
            </form>
            <nav className="flex flex-col gap-1">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-sage-50">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
