import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Printer, Trash2, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { formatKZT, formatDate } from "@/lib/format";
import { formatPhone, whatsappLink } from "@/lib/phone";
import { pickProducts } from "@/lib/admin-data";
import { telegramConfigured } from "@/lib/telegram";
import { PageHeader, StatusPill, Field, Check } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { OrderItemsEditor } from "@/components/admin/OrderEditor";
import { setOrderStatus, setPayment, saveOrderInfo, deleteOrder } from "../actions";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { t, lang } = await getT();
  const [order, products] = await Promise.all([
    prisma.order.findUnique({ where: { id }, include: { items: true, events: { orderBy: { createdAt: "desc" } }, customer: true } }),
    pickProducts(),
  ]);
  if (!order) notFound();
  const o = t.admin.orders;
  const locked = order.status === "DELIVERED" || order.status === "CANCELLED";
  const eventLabel = (m: string) => {
    if (m === "created") return lang === "kk" ? "Тапсырыс құрылды" : "Заказ создан";
    if (m === "status_changed") return o.status;
    if (m === "items_updated") return o.items;
    if (m === "info_updated") return lang === "kk" ? "Ақпарат жаңартылды" : "Информация обновлена";
    if (m.startsWith("payment:")) {
      const [, s, a] = m.split(":");
      return `${o.payment}: ${t.payment[s as keyof typeof t.payment] ?? s} (${formatKZT(+a)})`;
    }
    return m;
  };
  return (
    <>
      <PageHeader title={`№${order.number}`} back="/admin/orders">
        <StatusPill status={order.status} label={t.status[order.status]} />
        <StatusPill status={order.paymentStatus} label={t.payment[order.paymentStatus]} />
        <Link href={`/admin/receipt/${order.id}`} target="_blank" className="btn-outline btn-sm"><Printer className="h-3.5 w-3.5" />{o.receipt}</Link>
        <form action={deleteOrder}>
          <input type="hidden" name="id" value={order.id} />
          <ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton>
        </form>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">{o.items}</h2>
            <OrderItemsEditor
              orderId={order.id}
              locked={locked}
              products={products}
              deliveryFee={order.deliveryFee}
              extraDiscount={order.extraDiscount}
              initial={order.items.map((i) => ({ productId: i.productId, productName: i.productName, quantity: i.quantity, unitPrice: i.unitPrice, unitCost: i.unitCost }))}
            />
            {order.discountCode && <p className="mt-3 text-xs text-muted">{t.checkout.promo}: <b>{order.discountCode}</b></p>}
          </section>

          <section className="card p-5">
            <h2 className="mb-4 font-semibold">{o.deliveryMethod} / {o.internalNote}</h2>
            <ActionForm action={saveOrderInfo}>
              <input type="hidden" name="id" value={order.id} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={o.deliveryMethod}>
                  <select name="deliveryMethod" defaultValue={order.deliveryMethod} className="input">
                    <option value="DELIVERY">{t.deliveryMethod.DELIVERY}</option>
                    <option value="PICKUP">{t.deliveryMethod.PICKUP}</option>
                  </select>
                </Field>
                <Field label={o.address}><input name="deliveryAddress" defaultValue={order.deliveryAddress ?? ""} className="input" /></Field>
                <Field label={o.customerNote}><textarea name="customerNote" rows={3} defaultValue={order.customerNote ?? ""} className="input" /></Field>
                <Field label={o.internalNote}><textarea name="internalNote" rows={3} defaultValue={order.internalNote ?? ""} className="input" /></Field>
              </div>
              <SubmitButton className="btn-outline btn-sm">{t.common.save}</SubmitButton>
            </ActionForm>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{o.history}</h2>
            <ol className="space-y-2 text-sm">
              {order.events.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-2">
                  <span className="w-32 shrink-0 text-xs text-muted">{formatDate(e.createdAt, "ru", true)}</span>
                  <span>{eventLabel(e.message)}</span>
                  {e.status && <StatusPill status={e.status} label={t.status[e.status]} />}
                  {e.actor && <span className="text-xs text-muted">· {e.actor}</span>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card space-y-2 p-5 text-sm">
            <h2 className="mb-2 font-semibold">{o.customer}</h2>
            {order.customer ? (
              <Link href={`/admin/customers/${order.customer.id}`} className="block font-medium text-sage-700 hover:underline">{order.customerName}</Link>
            ) : (
              <p className="font-medium">{order.customerName}</p>
            )}
            <p className="tabular-nums">{formatPhone(order.customerPhone)}</p>
            <div className="flex gap-2 pt-1">
              <a href={`tel:${order.customerPhone}`} className="btn-outline btn-sm"><Phone className="h-3.5 w-3.5" /></a>
              <a href={whatsappLink(order.customerPhone, `№${order.number}`)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>
            </div>
            <p className="pt-2 text-xs text-muted">{o.date}: {formatDate(order.createdAt, "ru", true)} · {o.source}: {t.source[order.source]}</p>
            {order.deliveredAt && <p className="text-xs text-muted">{t.status.DELIVERED}: {formatDate(order.deliveredAt, "ru", true)}</p>}
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{o.updateStatus}</h2>
            <ActionForm action={setOrderStatus}>
              <input type="hidden" name="id" value={order.id} />
              <select name="status" defaultValue={order.status} className="input">
                {(["NEW", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"] as const).map((s) => <option key={s} value={s}>{t.status[s]}</option>)}
              </select>
              {order.telegramChatId && telegramConfigured() && <Check name="notify" label={o.notifyCustomer} defaultChecked />}
              <SubmitButton className="btn-primary w-full">{t.common.save}</SubmitButton>
            </ActionForm>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{o.payment}</h2>
            <ActionForm action={setPayment}>
              <input type="hidden" name="id" value={order.id} />
              <select name="paymentStatus" defaultValue={order.paymentStatus} className="input">
                {(["UNPAID", "PARTIAL", "PAID", "REFUNDED"] as const).map((s) => <option key={s} value={s}>{t.payment[s]}</option>)}
              </select>
              <Field label={o.amountPaid} hint={`${o.total}: ${formatKZT(order.total)}`}><input name="amountPaid" type="number" min={0} defaultValue={order.amountPaid} className="input" /></Field>
              <Field label={o.paymentMethod}><input name="paymentMethod" defaultValue={order.paymentMethod ?? ""} placeholder="Kaspi / наличные" className="input" /></Field>
              <SubmitButton className="btn-outline w-full">{t.common.save}</SubmitButton>
            </ActionForm>
          </section>
        </aside>
      </div>
    </>
  );
}
