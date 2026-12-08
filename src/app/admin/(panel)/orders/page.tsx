import Link from "next/link";
import { Plus } from "lucide-react";
import type { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { formatKZT, formatDate } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { localDayStart } from "@/lib/finance";
import { PageHeader, Empty, StatusPill } from "@/components/admin/ui";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";

const STATUSES: OrderStatus[] = ["NEW", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"];
const PAYMENTS: PaymentStatus[] = ["UNPAID", "PARTIAL", "PAID", "REFUNDED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { t } = await getT();
  const where: Prisma.OrderWhereInput = {};
  if (sp.status && STATUSES.includes(sp.status as OrderStatus)) where.status = sp.status as OrderStatus;
  if (sp.status === "open") where.status = { in: ["NEW", "CONFIRMED", "PREPARING"] };
  if (sp.payment && PAYMENTS.includes(sp.payment as PaymentStatus)) where.paymentStatus = sp.payment as PaymentStatus;
  if (sp.q) {
    const q = sp.q.trim().slice(0, 100);
    const num = parseInt(q.replace(/^№|#/, ""), 10);
    const digits = q.replace(/\D/g, "");
    where.OR = [
      { customerName: { contains: q, mode: "insensitive" } },
      ...(digits.length >= 3 ? [{ customerPhone: { contains: digits.slice(-10) } }] : []),
      ...(Number.isFinite(num) && String(num) === q.replace(/^№|#/, "") ? [{ number: num }] : []),
    ];
  }
  const from = sp.from ? localDayStart(sp.from) : null;
  const to = sp.to ? localDayStart(sp.to) : null;
  if (from || to) where.createdAt = { ...(from ? { gte: from } : {}), ...(to ? { lt: new Date(to.getTime() + 86400000) } : {}) };
  const [orders, counts] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 300, include: { _count: { select: { items: true } } } }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const countOf = (s: OrderStatus) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const o = t.admin.orders;
  return (
    <>
      <PageHeader title={o.title}>
        <a href="/api/admin/export?type=orders" className="btn-outline btn-sm">{t.admin.finance.exportOrders}</a>
        <Link href="/admin/orders/new" className="btn-primary"><Plus className="h-4 w-4" />{o.new}</Link>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`badge border px-3 py-1.5 text-sm ${!sp.status ? "border-sage-700 bg-sage-700 text-white" : "border-line bg-white"}`}>{t.common.all}</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`badge border px-3 py-1.5 text-sm ${sp.status === s ? "border-sage-700 bg-sage-700 text-white" : "border-line bg-white"}`}>
            {t.status[s]} <span className="opacity-70">{countOf(s)}</span>
          </Link>
        ))}
      </div>
      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={sp.q} placeholder={`№ / ${t.admin.customers.searchPh}`} className="input" />
        <AutoSubmitSelect name="payment" defaultValue={sp.payment ?? ""} className="input">
          <option value="">{o.payment}: {t.common.all}</option>
          {PAYMENTS.map((p) => <option key={p} value={p}>{t.payment[p]}</option>)}
        </AutoSubmitSelect>
        <input type="date" name="from" defaultValue={sp.from} className="input" aria-label={t.admin.finance.from} />
        <input type="date" name="to" defaultValue={sp.to} className="input" aria-label={t.admin.finance.to} />
        <button className="btn-outline">{t.common.filter}</button>
      </form>
      {orders.length === 0 ? (
        <Empty>{o.empty}</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-x min-w-[820px]">
            <thead><tr><th>{o.number}</th><th>{o.date}</th><th>{o.customer}</th><th>{o.source}</th><th>{o.status}</th><th>{o.payment}</th><th className="text-right">{o.total}</th></tr></thead>
            <tbody>
              {orders.map((x) => (
                <tr key={x.id} className="hover:bg-sage-50/40">
                  <td><Link href={`/admin/orders/${x.id}`} className="font-semibold text-sage-700 hover:underline">№{x.number}</Link></td>
                  <td className="whitespace-nowrap text-muted">{formatDate(x.createdAt, "ru", true)}</td>
                  <td><div className="font-medium">{x.customerName}</div><div className="text-xs text-muted">{formatPhone(x.customerPhone)}</div></td>
                  <td className="text-muted">{t.source[x.source]}</td>
                  <td><StatusPill status={x.status} label={t.status[x.status]} /></td>
                  <td><StatusPill status={x.paymentStatus} label={t.payment[x.paymentStatus]} /></td>
                  <td className="text-right font-semibold tabular-nums">{formatKZT(x.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
