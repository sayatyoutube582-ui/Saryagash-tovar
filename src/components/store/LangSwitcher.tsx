"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLang } from "@/app/actions/lang";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/format";

export function LangSwitcher({ className }: { className?: string }) {
  const { lang } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const change = (l: "kk" | "ru") => {
    if (l === lang) return;
    start(async () => {
      await setLang(l);
      router.refresh();
    });
  };
  return (
    <div
      className={cn("inline-flex rounded-full border border-line bg-white p-0.5 text-xs font-semibold", pending && "opacity-60", className)}
      role="group"
      aria-label="Language"
    >
      {(["kk", "ru"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => change(l)}
          aria-pressed={lang === l}
          className={cn(
            "rounded-full px-2.5 py-1 transition",
            lang === l ? "bg-sage-700 text-white" : "text-muted hover:text-ink",
          )}
        >
          {l === "kk" ? "ҚАЗ" : "РУС"}
        </button>
      ))}
    </div>
  );
}
