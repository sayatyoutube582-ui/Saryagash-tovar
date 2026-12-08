import Link from "next/link";
import { Plus } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { formatKZT, formatDate } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { PageHeader, Empty } from "@/components/admin/ui";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; consent?: string }> }) {
  await requireAdmin();
  const { q, consent } = await searchParams;
  const { t } = await getT();
  const where: Prisma.CustomerWhereInput = {};
  if (q) {
    const s = q.slice(0, 100);
    const digits = s.replace(/\D/g, "");
    where.OR = [{ name: { contains: s, mode: "insensitive" } }, ...(digits.length >= 3 ? [{ phone: { contains: digits.slice(-10) } }] : [])];
  }
  if (consent === "1") where.marketingConsent = true;
  const customers = await prisma.customer.findMany({ where, orderBy: { updatedAt: "desc" }, take: 300 });
  const stats = await prisma.order.groupBy({
    by: ["customerId"],
    where: { customerId: { in: customers.map((c) => c.id) }, status: { not: "CANCELLED" } },
    _sum: { total: true },
    _count: { _all: true },
    _max: { createdAt: true },
  });
  const byId = new Map(stats.map((s) => [s.customerId, s]));
  const f = t.admin.customers;
  return (
    <>
      <PageHeader title={f.title}>
        <Link href="/admin/customers/new" className="btn-primary"><Plus className="h-4 w-4" />{f.new}</Link>
      </PageHeader>
      <form className="card mb-4 flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder={f.searchPh} className="input max-w-md flex-1" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="consent" value="1" defaultChecked={consent === "1"} className="h-4 w-4 accent-sage-700" />{t.admin.marketing.consentedCustomers}</label>
        <button className="btn-outline">{t.common.search}</button>
      </form>
      {customers.length === 0 ? (
        <Empty>{f.empty}</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-x min-w-[720px]">
            <thead><tr><th>{f.name}</th><th>{f.phone}</th><th className="text-right">{f.orders}</th><th className="text-right">{f.totalSpent}</th><th>{f.lastOrder}</th><th></th></tr></thead>
            <tbody>
              {customers.map((c) => {
                const s = byId.get(c.id);
                return (
                  <tr key={c.id} className="hover:bg-sage-50/40">
                    <td><Link href={`/admin/customers/${c.id}`} className="font-medium hover:text-sage-700">{c.name}</Link></td>
                    <td className="whitespace-nowrap tabular-nums">{formatPhone(c.phone)}</td>
                    <td className="text-right tabular-nums">{s?._count._all ?? 0}</td>
                    <td className="text-right tabular-nums">{formatKZT(s?._sum.total ?? 0)}</td>
                    <td className="text-muted">{s?._max.createdAt ? formatDate(s._max.createdAt) : "—"}</td>
                    <td>{c.marketingConsent && <span className="badge bg-sage-100 text-sage-700">✓ consent</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
