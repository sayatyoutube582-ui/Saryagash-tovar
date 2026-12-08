"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, Boxes, FolderTree, Gift, HelpCircle, Image as ImageIcon, LayoutDashboard, Megaphone, Menu, MessageSquareQuote,
  Send, Settings, ShoppingCart, Upload, Users, Wallet, X,
} from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/format";

export function AdminNav({ children }: { children?: React.ReactNode }) {
  const { t } = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close drawer on navigation
  useEffect(() => setOpen(false), [pathname]);
  const n = t.admin.nav;
  const groups: { items: [string, string, React.ElementType][] }[] = [
    { items: [["/admin", n.dashboard, LayoutDashboard], ["/admin/orders", n.orders, ShoppingCart], ["/admin/customers", n.customers, Users]] },
    { items: [["/admin/products", n.products, Boxes], ["/admin/categories", n.categories, FolderTree], ["/admin/products/import", n.import, Upload]] },
    { items: [["/admin/finance", n.finance, BarChart3], ["/admin/expenses", n.expenses, Wallet]] },
    { items: [["/admin/marketing", n.marketing, Megaphone], ["/admin/discounts", n.discounts, Gift], ["/admin/banners", n.banners, ImageIcon], ["/admin/reviews", n.reviews, MessageSquareQuote], ["/admin/faq", n.faq, HelpCircle]] },
    { items: [["/admin/telegram", n.telegram, Send], ["/admin/settings", n.settings, Settings]] },
  ];
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : href === "/admin/products" ? pathname.startsWith(href) && !pathname.startsWith("/admin/products/import") : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-5">
      {groups.map((g, gi) => (
        <ul key={gi} className="flex flex-col gap-0.5">
          {g.items.map(([href, label, Icon]) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                  isActive(href) ? "bg-sage-700 text-white shadow-soft" : "text-muted hover:bg-sage-50 hover:text-ink",
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-sage-50 lg:hidden" aria-label={t.nav.menu}>
        <Menu className="h-5 w-5" />
      </button>
      <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-64 flex-col overflow-y-auto border-r border-line bg-white px-4 py-6 lg:flex">
        {nav}
        <div className="mt-auto pt-6">{children}</div>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col overflow-y-auto bg-white p-4 shadow-lift">
            <button type="button" onClick={() => setOpen(false)} className="mb-4 self-end rounded-full p-2 hover:bg-sage-50" aria-label={t.common.close}><X className="h-5 w-5" /></button>
            {nav}
            <div className="mt-auto pt-6">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}

