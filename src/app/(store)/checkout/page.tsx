import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const metadata: Metadata = { title: "Тапсырыс / Оформление", robots: { index: false } };

export default async function CheckoutPage() {
  const [{ t }, s] = await Promise.all([getT(), getSettings()]);
  return (
    <div className="container-x py-10">
      <h1 className="heading mb-8 text-3xl font-semibold sm:text-4xl">{t.checkout.title}</h1>
      <CheckoutForm hasWhatsApp={!!s.whatsapp} hasKaspi={!!s.kaspiPhone} />
    </div>
  );
}
