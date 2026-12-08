import Link from "next/link";
import { AlertTriangle, Banknote, Clock, PiggyBank, ShoppingCart, TrendingUp, Wallet, Receipt } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { financeReport, periodStart, TZ_OFFSET_MIN } from "@/lib/finance";
import { formatKZT, formatDate } from "@/lib/format";
import { StatCard, StatusPill } from "@/components/admin/ui";
import { BarChart } from "@/components/admin/BarChart";
import { CHART_COLORS } from "@/components/admin/chart-colors";

export default async function Dashboard() {
  await requireAdmin();
  const { t, lang } = await getT();
  const d = t.admin.dash;
  const now = new Date();
  const monthStart = periodStart("month", now);
  const weekStart = periodStart("week", now);
  const tomorrow = new Date(now.getTime() + 86400000);
  // last 8 weeks and last 6 months windows
  const weeksFrom = new Date(weekStart.getTime() - 7 * 7 * 86400000);
  const l = new Date(now.getTime() + TZ_OFFSET_MIN * 60000);
  const monthsFrom = new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth() - 5, 1) - TZ_OFFSET_MIN * 60000);
  const since90 = new Date(now.getTime() - 90 * 86400000);

  const [month, week, weekly, monthly, totalOrders, openOrders, receivable, recent, bestRaw, lowStock] = await Promise.all([
    financeReport(monthStart, tomorrow, "month"),
    financeReport(weekStart, tomorrow, "week"),
    financeReport(weeksFrom, tomorrow, "week"),
    financeReport(monthsFrom, tomorrow, "month"),
    prisma.order.count({ where: { status: { not: "CANCELLED" } } }),
    prisma.order.count({ where: { status: { in: ["NEW", "CONFIRMED", "PREPARING"] } } }),
    prisma.order.findMany({ where: { status: "DELIVERED", paymentStatus: { in: ["UNPAID", "PARTIAL"] } }, select: { total: true, amountPaid: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      where: { order: { status: "DELIVERED", deliveredAt: { gte: since90 } } },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 6,
    }),
    prisma.$queryRaw<{ id: string; nameKk: string; nameRu: string; stock: number; lowStockThreshold: number }[]>`
      SELECT id, "nameKk", "nameRu", stock, "lowStockThreshold" FROM "Product"
      WHERE "isActive" = true AND availability = 'AUTO' AND stock <= "lowStockThreshold"
      ORDER BY stock ASC LIMIT 10`,
  ]);
  const receivables = receivable.reduce((s, o) => s + (o.total - o.amountPaid), 0);
  const ms = month.summary;
  const monthLabel = (k: string) => {
    const [y, m] = k.split("-");
    return `${m}.${y.slice(2)}`;
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="heading text-2xl font-semibold sm:text-3xl">{t.admin.nav.dashboard}</h1>
        <p className="text-xs text-muted">{d.revenueNote}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label={`${d.revenue} · ${d.thisMonth}`} value={formatKZT(ms.revenue)} sub={`${d.thisWeek}: ${formatKZT(week.summary.revenue)}`} icon={<Banknote className="h-4 w-4" />} />
        <StatCard label={`${d.grossProfit} · ${d.thisMonth}`} value={formatKZT(ms.grossProfit)} sub={ms.revenue ? `${Math.round((ms.grossProfit / ms.revenue) * 100)}%` : undefined} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label={`${d.expenses} · ${d.thisMonth}`} value={formatKZT(ms.opex)} icon={<Wallet className="h-4 w-4" />} tone="gold" />
        <StatCard label={`${d.netProfit} · ${d.thisMonth}`} value={formatKZT(ms.netProfit)} tone={ms.netProfit < 0 ? "red" : "green"} icon={<PiggyBank className="h-4 w-4" />} />
        <StatCard label={d.totalOrders} value={String(totalOrders)} sub={`${d.thisMonth}: ${ms.orders} ${t.status.DELIVERED.toLowerCase()}`} icon={<ShoppingCart className="h-4 w-4" />} />
        <StatCard label={d.openOrders} value={String(openOrders)} icon={<Clock className="h-4 w-4" />} />
        <StatCard label={d.receivables} value={formatKZT(receivables)} tone={receivables > 0 ? "gold" : "default"} icon={<Receipt className="h-4 w-4" />} />
        <StatCard label={t.admin.finance.cashFlow + ` · ${d.thisMonth}`} value={formatKZT(ms.cashFlow)} tone={ms.cashFlow < 0 ? "red" : "default"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold">{d.weekly}</h2>
          <BarChart title={d.weekly} series={[{ key: "revenue", label: d.revenue, color: CHART_COLORS.revenue }]} data={weekly.rows.slice(-8).map((r) => ({ label: r.key.slice(8, 10) + "." + r.key.slice(5, 7), values: { revenue: r.revenue } }))} />
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold">{d.monthly}</h2>
          <BarChart
            title={d.monthly}
            series={[{ key: "revenue", label: d.revenue, color: CHART_COLORS.revenue }, { key: "net", label: d.netProfit, color: CHART_COLORS.profit }]}
            data={monthly.rows.map((r) => ({ label: monthLabel(r.key), values: { revenue: r.revenue, net: r.netProfit } }))}
          />
          <details className="mt-2 text-xs">
            <summary className="cursor-pointer text-muted">≡ table</summary>
            <table className="table-x mt-2">
              <thead><tr><th></th><th className="text-right">{d.revenue}</th><th className="text-right">{d.grossProfit}</th><th className="text-right">{d.netProfit}</th></tr></thead>
              <tbody>{monthly.rows.map((r) => <tr key={r.key}><td>{monthLabel(r.key)}</td><td className="text-right tabular-nums">{formatKZT(r.revenue)}</td><td className="text-right tabular-nums">{formatKZT(r.grossProfit)}</td><td className="text-right tabular-nums">{formatKZT(r.netProfit)}</td></tr>)}</tbody>
            </table>
          </details>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{d.recentOrders}</h2>
            <Link href="/admin/orders" className="text-xs text-sage-700 hover:underline">{t.common.viewAll}</Link>
          </div>
          {recent.length === 0 ? <p className="py-6 text-center text-sm text-muted">{t.admin.orders.empty}</p> : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-sage-50/40">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">№{o.number} · {o.customerName}</p>
                      <p className="text-xs text-muted">{formatDate(o.createdAt, "ru", true)} · {t.source[o.source]}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusPill status={o.status} label={t.status[o.status]} />
                      <span className="w-24 text-right text-sm font-semibold tabular-nums">{formatKZT(o.total)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 text-sm font-semibold">{d.bestSellers} <span className="font-normal text-muted">(90)</span></h2>
            {bestRaw.length === 0 ? <p className="text-sm text-muted">—</p> : (
              <ol className="space-y-2 text-sm">
                {bestRaw.map((b, i) => (
                  <li key={b.productName} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-[10px] font-bold text-gold-600">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{b.productName}</span>
                    <span className="shrink-0 text-xs text-muted">{b._sum.quantity} {t.common.pcs}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><AlertTriangle className="h-4 w-4 text-gold-600" />{d.lowStock}</h2>
            {lowStock.length === 0 ? <p className="text-sm text-muted">{d.noLowStock}</p> : (
              <ul className="space-y-2 text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <Link href={`/admin/products/${p.id}`} className="min-w-0 truncate hover:text-sage-700">{pick(p, "name", lang)}</Link>
                    <span className={`badge shrink-0 ${p.stock <= 0 ? "bg-red-50 text-red-700" : "bg-gold-100 text-gold-600"}`}>{p.stock} {d.left}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
