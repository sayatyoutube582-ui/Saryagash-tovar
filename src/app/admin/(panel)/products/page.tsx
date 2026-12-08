import Link from "next/link";
import { ImageOff, Plus, Upload } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { formatKZT, cn } from "@/lib/format";
import { PageHeader, Empty } from "@/components/admin/ui";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { quickStock } from "./actions";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; filter?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { t, lang } = await getT();
  const where: Prisma.ProductWhereInput = {};
  if (sp.q) {
    const q = sp.q.slice(0, 100);
    where.OR = [{ nameKk: { contains: q, mode: "insensitive" } }, { nameRu: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }];
  }
  if (sp.category) where.categoryId = sp.category === "none" ? null : sp.category;
  if (sp.filter === "hidden") where.isActive = false;
  if (sp.filter === "featured") where.featured = true;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where, include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } }, orderBy: { updatedAt: "desc" }, take: 500 }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const lowOnly = sp.filter === "low";
  const rows = lowOnly ? products.filter((p) => p.availability === "AUTO" && p.stock <= p.lowStockThreshold) : products;

  return (
    <>
      <PageHeader title={t.admin.products.title}>
        <Link href="/admin/products/import" className="btn-outline"><Upload className="h-4 w-4" />{t.admin.nav.import}</Link>
        <Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" />{t.admin.products.new}</Link>
      </PageHeader>
      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <input name="q" defaultValue={sp.q} placeholder={t.common.searchPlaceholder} className="input" />
        <AutoSubmitSelect name="category" defaultValue={sp.category ?? ""} className="input">
          <option value="">{t.admin.fields.category}: {t.common.all}</option>
          <option value="none">{t.admin.fields.noCategory}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{pick(c, "name", lang)}</option>)}
        </AutoSubmitSelect>
        <AutoSubmitSelect name="filter" defaultValue={sp.filter ?? ""} className="input">
          <option value="">{t.common.all}</option>
          <option value="low">{t.admin.dash.lowStock}</option>
          <option value="featured">{t.admin.fields.featured}</option>
          <option value="hidden">{t.product.unavailable}</option>
        </AutoSubmitSelect>
        <button className="btn-outline">{t.common.search}</button>
      </form>
      {rows.length === 0 ? (
        <Empty>{t.admin.products.empty}</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-x min-w-[860px]">
            <thead>
              <tr>
                <th></th>
                <th>{t.admin.orders.product}</th>
                <th>{t.admin.fields.category}</th>
                <th className="text-right">{t.admin.fields.price}</th>
                <th className="text-right">{t.admin.fields.cost}</th>
                <th className="text-right">{t.admin.fields.margin}</th>
                <th>{t.admin.fields.stock}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const low = p.availability === "AUTO" && p.stock <= p.lowStockThreshold;
                const margin = p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-sage-50/40">
                    <td className="w-14">
                      <div className="h-11 w-11 overflow-hidden rounded-lg bg-sage-50">
                        {p.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/api/images/${p.images[0].imageId}`} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sage-300"><ImageOff className="h-4 w-4" /></div>
                        )}
                      </div>
                    </td>
                    <td>
                      <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-sage-700">{pick(p, "name", lang)}</Link>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {p.sku && <span className="text-xs text-muted">{p.sku}</span>}
                        {!p.isActive && <span className="badge bg-stone-100 text-stone-500">{t.product.unavailable}</span>}
                        {p.featured && <span className="badge bg-gold-100 text-gold-600">★</span>}
                        {p.availability !== "AUTO" && <span className="badge bg-sky-50 text-sky-700">{t.admin.availability[p.availability]}</span>}
                      </div>
                    </td>
                    <td className="text-muted">{p.category ? pick(p.category, "name", lang) : "—"}</td>
                    <td className="text-right tabular-nums">{formatKZT(p.price)}</td>
                    <td className="text-right tabular-nums text-muted">{formatKZT(p.cost)}</td>
                    <td className={cn("text-right tabular-nums", margin < 0 ? "text-red-600" : "text-sage-700")}>{margin}%</td>
                    <td>
                      <form action={quickStock} className="flex items-center gap-1">
                        <input type="hidden" name="id" value={p.id} />
                        <input name="stock" type="number" defaultValue={p.stock} className={cn("input w-20 px-2 py-1.5", low && "border-red-300 bg-red-50 text-red-700")} aria-label={t.admin.fields.stock} />
                        <button className="btn-ghost btn-sm px-2">✓</button>
                      </form>
                    </td>
                    <td><Link href={`/admin/products/${p.id}`} className="btn-outline btn-sm">{t.common.edit}</Link></td>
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
