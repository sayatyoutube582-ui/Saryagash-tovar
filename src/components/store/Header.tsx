import Link from "next/link";
import { Search } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { Logo } from "./Logo";
import { LangSwitcher } from "./LangSwitcher";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const { t } = await getT();
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/catalog", label: t.nav.catalog },
    { href: "/delivery", label: t.nav.delivery },
    { href: "/reviews", label: t.nav.reviews },
    { href: "/faq", label: t.nav.faq },
    { href: "/contacts", label: t.nav.contacts },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/95">
      <div className="container-x flex h-16 items-center gap-4">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {links.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:bg-sage-50 hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <form action="/catalog" className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              className="w-56 rounded-full border border-line bg-cream py-2 pl-9 pr-3 text-sm transition focus:w-72 focus:border-sage-500 focus:bg-white focus:outline-none"
              placeholder={t.common.searchPlaceholder}
              aria-label={t.common.search}
            />
          </form>
          <LangSwitcher className="hidden sm:inline-flex" />
          <CartButton />
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
