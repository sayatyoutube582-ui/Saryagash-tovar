import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Plus, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { formatKZT, formatDate } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";
import { PageHeader, StatCard, StatusPill, Empty } from "@/components/admin/ui";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteCustomer } from "../actions";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { t } = await getT();
  const c = await prisma.customer.findUnique({ where: { id }, include: { orders: { orderBy: { createdAt: "desc" } } } });
  if (!c) notFound();
  const active = c.orders.filter((o) => o.status !== "CANCELLED");
  const delivered = c.orders.filter((o) => o.status === "DELIVERED");
  const f = t.admin.customers;
  return (
    <>
      <PageHeader title={c.name} back="/admin/customers">
        <a href={whatsappLink(c.phone)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>
        <Link href={`/admin/orders/new?customer=${c.id}`} className="btn-primary btn-sm"><Plus className="h-3.5 w-3.5" />{t.admin.orders.new}</Link>
        <form action={deleteCustomer}>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton>
        </form>
      </PageHeader>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={f.orders} value={String(active.length)} />
        <StatCard label={f.totalSpent} value={formatKZT(active.reduce((s, o) => s + o.total, 0))} sub={`${t.status.DELIVERED}: ${formatKZT(delivered.reduce((s, o) => s + o.total, 0))}`} />
        <StatCard label={t.admin.dash.receivables} value={formatKZT(delivered.reduce((s, o) => s + Math.max(0, o.total - o.amountPaid), 0))} tone="gold" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <CustomerForm c={c} />
        <div>
          <h2 className="heading mb-3 text-xl font-semibold">{f.history}</h2>
          {c.orders.length === 0 ? (
            <Empty>{t.admin.orders.empty}</Empty>
          ) : (
            <div className="card divide-y divide-line">
              {c.orders.map((o) => (
                <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-sage-50/50">
                  <div>
                    <p className="font-medium">№{o.number}</p>
                    <p className="text-xs text-muted">{formatDate(o.createdAt, "ru", true)}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <StatusPill status={o.status} label={t.status[o.status]} />
                    <StatusPill status={o.paymentStatus} label={t.payment[o.paymentStatus]} />
                    <span className="w-24 text-right font-semibold tabular-nums">{formatKZT(o.total)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
