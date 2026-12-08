import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { CartView } from "@/components/store/CartView";

export const metadata: Metadata = { title: "Себет / Корзина", robots: { index: false } };

export default async function CartPage() {
  const [{ t }, s] = await Promise.all([getT(), getSettings()]);
  return (
    <div className="container-x py-10">
      <h1 className="heading mb-8 text-3xl font-semibold sm:text-4xl">{t.cart.title}</h1>
      <CartView whatsapp={s.whatsapp} />
    </div>
  );
}
