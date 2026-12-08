import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { isDiscountLive } from "@/lib/pricing";
import { PageHeader } from "@/components/admin/ui";
import { DiscountForm } from "@/components/admin/DiscountForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteDiscount } from "../content-actions";

export default async function DiscountsPage() {
  await requireAdmin();
  const { t, lang } = await getT();
  const [discounts, cats, products] = await Promise.all([
    prisma.discount.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({ orderBy: { nameRu: "asc" }, select: { id: true, nameKk: true, nameRu: true } }),
  ]);
  const categories = cats.map((c) => ({ id: c.id, name: pick(c, "name", lang) }));
  const prods = products.map((p) => ({ id: p.id, name: pick(p, "name", lang) }));
  return (
    <>
      <PageHeader title={t.admin.discounts.title} />
      <div className="space-y-4">
        {discounts.map((d) => (
          <div key={d.id} className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className={`badge ${isDiscountLive(d) ? "bg-sage-100 text-sage-700" : "bg-stone-100 text-stone-500"}`}>{isDiscountLive(d) ? "● live" : "○ off"}</span>
              <form action={deleteDiscount}><input type="hidden" name="id" value={d.id} /><ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton></form>
            </div>
            <DiscountForm d={d} categories={categories} products={prods} />
          </div>
        ))}
        <div className="card border-dashed p-5">
          <h2 className="mb-3 font-semibold">{t.admin.discounts.new}</h2>
          <DiscountForm categories={categories} products={prods} />
        </div>
      </div>
    </>
  );
}
