import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  const { t, lang } = await getT();
  const faqs = await prisma.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="heading mb-8 text-3xl font-semibold sm:text-4xl">{t.pages.faqTitle}</h1>
      {faqs.length === 0 ? (
        <div className="card p-10 text-center text-muted">{t.pages.faqEmpty}</div>
      ) : (
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.id} className="group card overflow-hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium [&::-webkit-details-marker]:hidden">
                {pick(f, "question", lang)}
                <ChevronDown className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-180" />
              </summary>
              <div className="whitespace-pre-line px-5 pb-5 text-sm leading-relaxed text-muted">{pick(f, "answer", lang)}</div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
