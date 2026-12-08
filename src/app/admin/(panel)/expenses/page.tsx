import { Trash2 } from "lucide-react";
import type { ExpenseCategory, Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { parsePeriod } from "@/lib/period";
import { toLocalYmd } from "@/lib/finance";
import { formatKZT, formatDate } from "@/lib/format";
import { PageHeader, Field, Empty } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { saveExpense, deleteExpense } from "./actions";

const CATS: ExpenseCategory[] = ["PRODUCT_PURCHASE", "DELIVERY", "ADVERTISING", "OTHER"];

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; category?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { t } = await getT();
  const e = t.admin.expenses;
  const p = parsePeriod(sp);
  const where: Prisma.ExpenseWhereInput = { date: { gte: p.from, lt: p.to } };
  if (sp.category && CATS.includes(sp.category as ExpenseCategory)) where.category = sp.category as ExpenseCategory;
  const [items, byCat] = await Promise.all([
    prisma.expense.findMany({ where, orderBy: { date: "desc" }, take: 1000 }),
    prisma.expense.groupBy({ by: ["category"], where: { date: { gte: p.from, lt: p.to } }, _sum: { amount: true } }),
  ]);
  return (
    <>
      <PageHeader title={e.title}>
        <a href={`/api/admin/export?type=expenses&from=${p.fromYmd}&to=${p.toYmd}`} className="btn-outline btn-sm">{t.admin.finance.exportExpenses}</a>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <form className="card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
            <div><label className="label">{t.admin.finance.from}</label><input type="date" name="from" defaultValue={p.fromYmd} className="input" /></div>
            <div><label className="label">{t.admin.finance.to}</label><input type="date" name="to" defaultValue={p.toYmd} className="input" /></div>
            <div>
              <label className="label">{e.category}</label>
              <select name="category" defaultValue={sp.category ?? ""} className="input">
                <option value="">{t.common.all}</option>
                {CATS.map((c) => <option key={c} value={c}>{e.cat[c]}</option>)}
              </select>
            </div>
            <button className="btn-outline">{t.common.filter}</button>
          </form>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATS.map((c) => (
              <div key={c} className="card p-4">
                <p className="text-xs text-muted">{e.cat[c]}</p>
                <p className="mt-1 font-semibold tabular-nums">{formatKZT(byCat.find((b) => b.category === c)?._sum.amount ?? 0)}</p>
              </div>
            ))}
          </div>
          {items.length === 0 ? <Empty>{e.empty}</Empty> : (
            <div className="card overflow-x-auto">
              <table className="table-x min-w-[560px]">
                <thead><tr><th>{e.date}</th><th>{e.category}</th><th>{e.description}</th><th className="text-right">{e.amount}</th><th></th></tr></thead>
                <tbody>
                  {items.map((x) => (
                    <tr key={x.id}>
                      <td className="whitespace-nowrap">{formatDate(new Date(toLocalYmd(x.date)))}</td>
                      <td>{e.cat[x.category]}</td>
                      <td className="text-muted">{x.description}</td>
                      <td className="text-right font-medium tabular-nums">{formatKZT(x.amount)}</td>
                      <td><form action={deleteExpense}><input type="hidden" name="id" value={x.id} /><ConfirmButton className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></ConfirmButton></form></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card h-fit p-5">
          <h2 className="mb-3 font-semibold">{e.new}</h2>
          <ActionForm action={saveExpense} resetOnSuccess>
            <Field label={e.date}><input type="date" name="date" required defaultValue={toLocalYmd(new Date())} className="input" /></Field>
            <Field label={e.category}>
              <select name="category" className="input">{CATS.map((c) => <option key={c} value={c}>{e.cat[c]}</option>)}</select>
            </Field>
            <Field label={e.amount}><input type="number" name="amount" min={1} required className="input" /></Field>
            <Field label={e.description}><input name="description" maxLength={500} className="input" /></Field>
            <p className="text-xs text-muted">{t.admin.finance.explain}</p>
            <SubmitButton>{t.common.add}</SubmitButton>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
