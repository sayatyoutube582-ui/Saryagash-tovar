import type { Metadata } from "next";
import { AtSign, Clock, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { getSettings } from "@/lib/settings";
import { formatPhone, whatsappLink } from "@/lib/phone";

export const metadata: Metadata = { title: "Байланыс / Контакты" };

export default async function ContactsPage() {
  const [{ t, lang }, s] = await Promise.all([getT(), getSettings()]);
  const tg = s.telegramUsername.replace(/^@/, "");
  const ig = s.instagram.replace(/^@/, "");
  const rows: [React.ReactNode, string, string | null, string | null][] = [
    [<Phone key="p" className="h-5 w-5" />, t.pages.phone, s.phone ? formatPhone(s.phone) : null, s.phone ? `tel:${s.phone}` : null],
    [<MessageCircle key="w" className="h-5 w-5" />, t.pages.whatsapp, s.whatsapp ? formatPhone("+" + s.whatsapp.replace(/\D/g, "")) : null, s.whatsapp ? whatsappLink(s.whatsapp) : null],
    [<Send key="t" className="h-5 w-5" />, t.pages.telegram, tg ? "@" + tg : null, tg ? `https://t.me/${tg}` : null],
    [<AtSign key="i" className="h-5 w-5" />, t.pages.instagram, ig ? "@" + ig : null, ig ? `https://instagram.com/${ig}` : null],
    [<MapPin key="a" className="h-5 w-5" />, t.pages.address, pick(s, "address", lang) || t.pages.city, null],
    [<Clock key="h" className="h-5 w-5" />, t.pages.workingHours, pick(s, "workingHours", lang) || null, null],
  ];
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="heading mb-8 text-3xl font-semibold sm:text-4xl">{t.pages.contactsTitle}</h1>
      <div className="card divide-y divide-line">
        {rows.map(([icon, label, value, href]) => (
          <div key={label} className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-600">{icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
              {value ? (
                href ? (
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium text-ink hover:text-sage-700">{value}</a>
                ) : (
                  <p className="whitespace-pre-line font-medium">{value}</p>
                )
              ) : (
                <p className="text-sm text-muted">{t.pages.notConfigured}</p>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 rounded-xl bg-gold-100/60 px-4 py-3 text-xs text-gold-600">{t.disclaimer}</p>
    </div>
  );
}
