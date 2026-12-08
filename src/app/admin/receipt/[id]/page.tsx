import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { pick } from "@/lib/i18n/dict";
import { formatKZT, formatDate } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { PrintButton } from "./PrintButton";

export const metadata = { robots: { index: false } };

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [{ t, lang }, s, order] = await Promise.all([getT(), getSettings(), prisma.order.findUnique({ where: { id }, include: { items: true } })]);
  if (!order) notFound();
  const o = t.admin.orders;
  return (
    <div className="mx-auto max-w-md bg-white p-6 text-sm text-black print:max-w-none print:p-0">
      <div className="no-print mb-4 flex justify-end"><PrintButton label={t.common.print} /></div>
      <div className="text-center">
        <p className="font-serif text-lg font-semibold">{s.storeName}</p>
        <p className="text-xs">{pick(s, "address", lang)}</p>
        {s.phone && <p className="text-xs">{formatPhone(s.phone)}</p>}
      </div>
      <hr className="my-3 border-dashed border-black/40" />
      <p className="text-center font-semibold">{o.receiptTitle} №{order.number}</p>
      <p className="text-center text-xs">{formatDate(order.createdAt, "ru", true)}</p>
      <hr className="my-3 border-dashed border-black/40" />
      <p>{o.customer}: {order.customerName}</p>
      <p>{formatPhone(order.customerPhone)}</p>
      <p>{t.deliveryMethod[order.deliveryMethod]}{order.deliveryAddress ? `: ${order.deliveryAddress}` : ""}</p>
      <hr className="my-3 border-dashed border-black/40" />
      <table className="w-full text-xs">
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id} className="align-top">
              <td className="py-1 pr-2">{i.productName}<br /><span className="text-black/60">{i.quantity} × {formatKZT(i.unitPrice)}</span></td>
              <td className="py-1 text-right whitespace-nowrap">{formatKZT(i.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr className="my-3 border-dashed border-black/40" />
      <dl className="space-y-1">
        <div className="flex justify-between"><dt>{t.cart.subtotal}</dt><dd>{formatKZT(order.subtotal)}</dd></div>
        {order.discountTotal > 0 && <div className="flex justify-between"><dt>{t.cart.discount}</dt><dd>−{formatKZT(order.discountTotal)}</dd></div>}
        <div className="flex justify-between"><dt>{t.cart.delivery}</dt><dd>{formatKZT(order.deliveryFee)}</dd></div>
        <div className="flex justify-between text-base font-bold"><dt>{t.cart.total}</dt><dd>{formatKZT(order.total)}</dd></div>
        <div className="flex justify-between text-xs"><dt>{o.payment}</dt><dd>{t.payment[order.paymentStatus]}{order.amountPaid > 0 ? ` (${formatKZT(order.amountPaid)})` : ""}</dd></div>
      </dl>
      <hr className="my-3 border-dashed border-black/40" />
      <p className="text-center text-xs">{o.thanks}</p>
      <p className="mt-2 text-center text-[10px] text-black/60">{t.disclaimer}</p>
    </div>
  );
}
