import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { formatKZT } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";

export const metadata: Metadata = { title: "Тапсырыс / Заказ", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ wa?: string }> }) {
  const { token } = await params;
  const { wa } = await searchParams;
  if (!/^[a-z0-9]{20,40}$/i.test(token)) notFound();
  const [{ t, lang }, settings] = await Promise.all([getT(), getSettings()]);
  // Only non-sensitive order data is shown; the token is unguessable.
  const order = await prisma.order.findUnique({
    where: { publicToken: token },
    select: { number: true, status: true, total: true, deliveryFee: true, discountTotal: true, deliveryMethod: true, items: { select: { productName: true, quantity: true, lineTotal: true } } },
  });
  if (!order) notFound();
  const waText =
    (lang === "kk" ? `Сәлеметсіз бе! Мен №${order.number} тапсырысты рәсімдедім:` : `Здравствуйте! Я оформил(а) заказ №${order.number}:`) +
    "\n" + order.items.map((i) => `• ${i.productName} × ${i.quantity}`).join("\n") + `\n${t.cart.total}: ${formatKZT(order.total)}`;

  return (
    <div className="container-x max-w-2xl py-14">
      <div className="card p-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-sage-600" />
        <h1 className="heading mt-4 text-3xl font-semibold">{t.orderPage.thanks}</h1>
        <p className="mt-2 text-muted">{t.orderPage.number}: <b className="text-ink">№{order.number}</b></p>
        <p className="mt-1 text-sm text-muted">{t.orderPage.status}: {t.status[order.status]}</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">{t.orderPage.willContact}</p>
        {settings.whatsapp && (
          <a href={whatsappLink(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className={wa ? "btn-gold mt-6 px-7 py-3.5" : "btn-outline mt-6"}>
            <MessageCircle className="h-4 w-4" /> {t.orderPage.openWhatsApp}
          </a>
        )}
      </div>
      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-semibold">{t.orderPage.items}</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex justify-between gap-3"><span>{i.productName} × {i.quantity}</span><span>{formatKZT(i.lineTotal)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          {order.discountTotal > 0 && <div className="flex justify-between text-sage-700"><dt>{t.cart.discount}</dt><dd>−{formatKZT(order.discountTotal)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">{t.deliveryMethod[order.deliveryMethod]}</dt><dd>{formatKZT(order.deliveryFee)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>{t.cart.total}</dt><dd>{formatKZT(order.total)}</dd></div>
        </dl>
      </div>
      <div className="mt-6 text-center"><Link href="/catalog" className="text-sm text-sage-700 hover:underline">{t.cart.continue}</Link></div>
    </div>
  );
}
