import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { getLang } from "@/lib/i18n/server";
import { LangProvider } from "@/lib/i18n/client";

const body = Inter({ variable: "--font-body", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap" });
const heading = Lora({ variable: "--font-heading", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "SAYAT ERSAG BUSINESS — Сарыағаш", template: "%s · SAYAT ERSAG BUSINESS" },
  description:
    "Ersağ тұрмыстық және күтім өнімдері — Сарыағаш бойынша тапсырыс пен жеткізу. Тәуелсіз дистрибьютор. / Продукция Ersağ в Сарыагаше. Независимый дистрибьютор.",
};

export const viewport: Viewport = { themeColor: "#2f6340" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
