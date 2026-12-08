import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { financeReport } from "@/lib/finance";
import { parsePeriod } from "@/lib/period";
import { formatKZT, cn } from "@/lib/format";
import { PageHeader, StatCard } from "@/components/admin/ui";
import { BarChart } from "@/components/admin/BarChart";
import { CHART_COLORS } from "@/components/admin/chart-colors";

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; g?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { t } = await getT();
  const f = t.admin.finance;
  const p = parsePeriod(sp);
  const { summary: s, rows } = await financeReport(p.from, p.to, p.g);
  const q = `from=${p.fromYmd}&to=${p.toYmd}&g=${p.g}`;
  const pct = (v: number) => (s.revenue ? ` (${Math.round((v / s.revenue) * 100)}%)` : "");
  const pl: [string, number, string?][] = [
    [f.revenue, s.revenue, "font-semibold"],
    [`− ${f.cogs}`, -s.cogs],
    [f.grossProfit + pct(s.grossProfit), s.grossProfit, "font-semibold border-t border-line"],
    [`− ${f.deliveryExp}`, -s.deliveryExp],
    [`− ${f.advertisingExp}`, -s.advertisingExp],
    [`− ${f.otherExp}`, -s.otherExp],
    [f.netProfit + pct(s.netProfit), s.netProfit, "text-base font-bold border-t-2 border-ink/20"],
  ];
  const cash: [string, number, string?][] = [
    [f.cashIn, s.cashIn],
    [`− ${f.purchases}`, -s.purchases],
    [`− ${f.opex}`, -s.opex],
    [f.cashFlow, s.cashFlow, "font-bold border-t border-line"],
  ];
  const labelOf = (k: string) => (p.g === "month" ? k : k.slice(8, 10) + "." + k.slice(5, 7));
  return (
    <>
      <PageHeader title={f.title}>
        <a href={`/api/admin/export?type=report&${q}`} className="btn-outline btn-sm"><Download className="h-3.5 w-3.5" />{f.exportReport}</a>
        <a href={`/api/admin/export?type=orders&${q}`} className="btn-outline btn-sm"><Download className="h-3.5 w-3.5" />{f.exportOrders}</a>
        <a href={`/api/admin/export?type=expenses&${q}`} className="btn-outline btn-sm"><Download className="h-3.5 w-3.5" />{f.exportExpenses}</a>
      </PageHeader>

      <form className="card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <div><label className="label">{f.from}</label><input type="date" name="from" defaultValue={p.fromYmd} className="input" /></div>
        <div><label className="label">{f.to}</label><input type="date" name="to" defaultValue={p.toYmd} className="input" /></div>
        <div>
          <label className="label">{f.breakdown}</label>
          <select name="g" defaultValue={p.g} className="input">
            <option value="day">{f.daily}</option>
            <option value="week">{f.weekly}</option>
            <option value="month">{f.monthly}</option>
          </select>
        </div>
        <button className="btn-primary">{t.common.apply}</button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={f.revenue} value={formatKZT(s.revenue)} sub={`${f.orders}: ${s.orders}`} />
        <StatCard label={f.grossProfit} value={formatKZT(s.grossProfit)} />
        <StatCard label={f.netProfit} value={formatKZT(s.netProfit)} tone={s.netProfit < 0 ? "red" : "green"} />
        <StatCard label={f.cashFlow} value={formatKZT(s.cashFlow)} tone={s.cashFlow < 0 ? "red" : "default"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">P&amp;L</h2>
          <table className="w-full text-sm"><tbody>
            {pl.map(([l, v, cls]) => (
              <tr key={l} className={cls}><td className="py-1.5">{l}</td><td className={cn("py-1.5 text-right tabular-nums", v < 0 && "text-muted")}>{formatKZT(v)}</td></tr>
            ))}
          </tbody></table>
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">{f.cashFlow}</h2>
          <table className="w-full text-sm"><tbody>
            {cash.map(([l, v, cls]) => (
              <tr key={l} className={cls}><td className="py-1.5">{l}</td><td className={cn("py-1.5 text-right tabular-nums", v < 0 && "text-muted")}>{formatKZT(v)}</td></tr>
            ))}
          </tbody></table>
          <p className="mt-4 rounded-xl bg-sage-50 p-3 text-xs leading-relaxed text-muted">{f.explain}</p>
        </section>
      </div>

      <section className="card mt-6 p-5">
        <h2 className="mb-3 font-semibold">{f.breakdown}</h2>
        {rows.length <= 62 && (
          <BarChart
            title={f.breakdown}
            series={[{ key: "revenue", label: f.revenue, color: CHART_COLORS.revenue }, { key: "net", label: f.netProfit, color: CHART_COLORS.profit }]}
            data={rows.map((r) => ({ label: labelOf(r.key), values: { revenue: r.revenue, net: r.netProfit } }))}
          />
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="table-x min-w-[900px] text-xs">
            <thead><tr><th>{f.period}</th><th className="text-right">{f.orders}</th><th className="text-right">{f.revenue}</th><th className="text-right">{f.cogs}</th><th className="text-right">{f.grossProfit}</th><th className="text-right">{f.opex}</th><th className="text-right">{f.netProfit}</th><th className="text-right">{f.purchases}</th><th className="text-right">{f.cashFlow}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td className="whitespace-nowrap">{r.key}</td>
                  <td className="text-right tabular-nums">{r.orders}</td>
                  <td className="text-right tabular-nums">{formatKZT(r.revenue)}</td>
                  <td className="text-right tabular-nums">{formatKZT(r.cogs)}</td>
                  <td className="text-right tabular-nums">{formatKZT(r.grossProfit)}</td>
                  <td className="text-right tabular-nums">{formatKZT(r.opex)}</td>
                  <td className={cn("text-right font-semibold tabular-nums", r.netProfit < 0 && "text-red-600")}>{formatKZT(r.netProfit)}</td>
                  <td className="text-right tabular-nums">{formatKZT(r.purchases)}</td>
                  <td className={cn("text-right tabular-nums", r.cashFlow < 0 && "text-red-600")}>{formatKZT(r.cashFlow)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
