import { MessageCircle, Send } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { whatsappLink } from "@/lib/phone";

/** Always-visible WhatsApp / Telegram shortcuts. Renders nothing until contacts are set in admin settings. */
export async function FloatingContact() {
  const [s, { t }] = await Promise.all([getSettings(), getT()]);
  const tg = s.telegramUsername.replace(/^@/, "").trim();
  if (!s.whatsapp && !tg) return null;
  return (
    <div className="fixed bottom-24 right-4 z-30 flex flex-col gap-2.5 lg:bottom-6 lg:right-6" aria-label={t.extra.contactUs}>
      {tg && (
        <a href={`https://t.me/${tg}`} target="_blank" rel="noopener noreferrer" aria-label="Telegram"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#229ED9] lg:h-12 lg:w-12 text-white shadow-lift transition hover:scale-105">
          <Send className="h-5 w-5" />
        </a>
      )}
      {s.whatsapp && (
        <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] lg:h-14 lg:w-14 text-white shadow-lift transition hover:scale-105">
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
    </div>
  );
}
