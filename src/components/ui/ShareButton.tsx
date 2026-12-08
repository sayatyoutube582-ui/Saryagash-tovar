"use client";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { useT } from "@/lib/i18n/client";

export function ShareButton({ url, title, className = "btn-outline" }: { url: string; title: string; className?: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const full = url.startsWith("http") ? url : window.location.origin + url;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: full });
        return;
      } catch {
        /* user cancelled — fall back to copy */
      }
    }
    await navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={onClick} className={className}>
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? t.common.copied : t.common.share}
    </button>
  );
}
