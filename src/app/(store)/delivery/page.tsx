import type { Metadata } from "next";
import { Clock, MapPin, Store, Truck } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { getSettings, intSetting } from "@/lib/settings";
import { formatKZT } from "@/lib/format";

export const metadata: Metadata = { title: "Жеткізу / Доставка" };

export default async function DeliveryPage() {
  const [{ t, lang }, s] = await Promise.all([getT(), getSettings()]);
  const fee = intSetting(s.deliveryFee);
  const free = intSetting(s.freeDeliveryFrom);
  return (
    <div className="container-x max-w-4xl py-12">
      <h1 className="heading text-3xl font-semibold sm:text-4xl">{t.pages.deliveryTitle}</h1>
      <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{pick(s, "deliveryInfo", lang)}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <InfoCard icon={<Truck className="h-5 w-5" />} title={t.pages.deliveryFee} text={fee > 0 ? formatKZT(fee) : t.pages.notConfigured} />
        {free > 0 && <InfoCard icon={<Truck className="h-5 w-5" />} title={t.pages.freeDeliveryFrom} text={`${formatKZT(free)} ${t.common.from}`} />}
        <InfoCard icon={<Store className="h-5 w-5" />} title={t.pages.pickup} text={pick(s, "pickupInfo", lang) || pick(s, "address", lang) || t.pages.notConfigured} />
        <InfoCard icon={<Clock className="h-5 w-5" />} title={t.pages.workingHours} text={pick(s, "workingHours", lang) || t.pages.notConfigured} />
        <InfoCard icon={<MapPin className="h-5 w-5" />} title={t.pages.address} text={t.pages.city} />
      </div>
    </div>
  );
}

function InfoCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="card flex gap-4 p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-600">{icon}</span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 whitespace-pre-line text-sm text-muted">{text}</p>
      </div>
    </div>
  );
}
