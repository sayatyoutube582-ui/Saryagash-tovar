import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { pick } from "@/lib/i18n/dict";
import { formatPhone, whatsappLink } from "@/lib/phone";
import { Logo } from "./Logo";

export async function Footer() {
  const [{ t, lang }, s] = await Promise.all([getT(), getSettings()]);
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{t.home.heroSubtitle}</p>
          <p className="mt-4 max-w-md rounded-xl bg-gold-100/60 px-3 py-2 text-xs leading-relaxed text-gold-600">{t.disclaimer}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t.footer.info}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-sage-700" href="/catalog">{t.nav.catalog}</Link></li>
            <li><Link className="hover:text-sage-700" href="/delivery">{t.nav.delivery}</Link></li>
            <li><Link className="hover:text-sage-700" href="/faq">{t.nav.faq}</Link></li>
            <li><Link className="hover:text-sage-700" href="/reviews">{t.nav.reviews}</Link></li>
            <li><Link className="hover:text-sage-700" href="/track">{t.extra.track}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t.footer.contact}</h3>
          <ul className="space-y-2 text-sm text-muted">
            {s.phone && <li><a className="hover:text-sage-700" href={`tel:${s.phone}`}>{formatPhone(s.phone)}</a></li>}
            {s.whatsapp && (
              <li><a className="hover:text-sage-700" href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            )}
            {s.telegramUsername && (
              <li><a className="hover:text-sage-700" href={`https://t.me/${s.telegramUsername.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer">Telegram</a></li>
            )}
            <li>{pick(s, "address", lang) || t.pages.city}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} {s.storeName}. {t.footer.rights}.
      </div>
    </footer>
  );
}
