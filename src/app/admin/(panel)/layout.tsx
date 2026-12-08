import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { Logo } from "@/components/store/Logo";
import { LangSwitcher } from "@/components/store/LangSwitcher";
import { AdminNav } from "@/components/admin/AdminNav";
import { logoutAction } from "../login/actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const { t } = await getT();
  return (
    <div className="min-h-screen bg-cream">
      <header className="no-print fixed inset-x-0 top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
        <AdminNav>
          <div className="rounded-xl bg-sage-50 p-3 text-xs">
            <p className="font-semibold text-ink">{admin.name}</p>
            <p className="truncate text-muted">{admin.email}</p>
          </div>
        </AdminNav>
        <Logo />
        <span className="hidden rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-600 sm:inline">{t.admin.panel}</span>
        <div className="ml-auto flex items-center gap-2">
          <LangSwitcher />
          <Link href="/" target="_blank" className="btn-ghost btn-sm hidden sm:inline-flex"><ExternalLink className="h-3.5 w-3.5" />{t.admin.viewStore}</Link>
          <form action={logoutAction}>
            <button className="btn-outline btn-sm"><LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">{t.admin.logout}</span></button>
          </form>
        </div>
      </header>
      <div className="pt-16 lg:pl-64">
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
