import type { Category } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import type { Dict } from "@/lib/i18n/dict";
import { PageHeader, Field, Check } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { saveCategory, deleteCategory } from "./actions";

function CategoryFields({ c, t }: { c?: Category; t: Dict }) {
  const f = t.admin.fields;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label={f.nameKk}><input name="nameKk" defaultValue={c?.nameKk} required className="input" /></Field>
      <Field label={f.nameRu}><input name="nameRu" defaultValue={c?.nameRu} required className="input" /></Field>
      <Field label={f.slug}><input name="slug" defaultValue={c?.slug} className="input" /></Field>
      <Field label={f.sortOrder}><input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className="input" /></Field>
      <Field label={f.descriptionKk} className="sm:col-span-2"><input name="descriptionKk" defaultValue={c?.descriptionKk ?? ""} className="input" /></Field>
      <Field label={f.descriptionRu} className="sm:col-span-2"><input name="descriptionRu" defaultValue={c?.descriptionRu ?? ""} className="input" /></Field>
      <Check name="isActive" label={f.active} defaultChecked={c?.isActive ?? true} />
    </div>
  );
}

export default async function CategoriesPage() {
  await requireAdmin();
  const { t } = await getT();
  const cats = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title={t.admin.categories.title} />
      <div className="space-y-4">
        {cats.map((c) => (
          <div key={c.id} className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted">{t.admin.categories.productsCount}: {c._count.products}</span>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton><Trash2 className="h-3.5 w-3.5" />{t.common.delete}</ConfirmButton>
              </form>
            </div>
            <ActionForm action={saveCategory}>
              <CategoryFields c={c} t={t} />
              <SubmitButton className="btn-outline btn-sm">{t.common.save}</SubmitButton>
            </ActionForm>
          </div>
        ))}
        <div className="card border-dashed p-5">
          <h2 className="mb-3 font-semibold">{t.admin.categories.new}</h2>
          <ActionForm action={saveCategory} resetOnSuccess>
            <CategoryFields t={t} />
            <SubmitButton>{t.common.create}</SubmitButton>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
