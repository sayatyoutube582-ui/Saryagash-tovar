import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { getCurrentAdmin } from "@/lib/auth";
import { Logo } from "@/components/store/Logo";
import { LangSwitcher } from "@/components/store/LangSwitcher";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  const { t } = await getT();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sage-50 via-cream to-gold-100/40 p-4">
      <div className="card w-full max-w-sm p-8">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <LangSwitcher />
        </div>
        <h1 className="heading mb-6 text-2xl font-semibold">{t.admin.loginTitle}</h1>
        <LoginForm />
      </div>
    </div>
  );
}
