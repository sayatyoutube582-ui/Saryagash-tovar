import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Тапсырысты тексеру / Проверить заказ", robots: { index: false } };

export default async function TrackPage() {
  const { t } = await getT();
  return (
    <div className="container-x max-w-md py-14">
      <h1 className="heading text-3xl font-semibold">{t.extra.track}</h1>
      <p className="mb-6 mt-2 text-sm text-muted">{t.extra.trackIntro}</p>
      <TrackForm />
    </div>
  );
}
