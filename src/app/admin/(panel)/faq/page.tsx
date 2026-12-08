import type { Faq } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import type { Dict } from "@/lib/i18n/dict";
import { PageHeader, Field, Check } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { saveFaq, deleteFaq } from "../content-actions";

function FaqFields({ q, t }: { q?: Faq; t: Dict }) {
  const f = t.admin.faq;
  return (
    <>
      {q && <input type="hidden" name="id" value={q.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={f.qKk}><input name="questionKk" defaultValue={q?.questionKk} required className="input" /></Field>
        <Field label={f.qRu}><input name="questionRu" defaultValue={q?.questionRu} required className="input" /></Field>
        <Field label={f.aKk}><textarea name="answerKk" rows={3} defaultValue={q?.answerKk} required className="input" /></Field>
        <Field label={f.aRu}><textarea name="answerRu" rows={3} defaultValue={q?.answerRu} required className="input" /></Field>
        <Field label={t.admin.fields.sortOrder}><input name="sortOrder" type="number" defaultValue={q?.sortOrder ?? 0} className="input" /></Field>
      </div>
      <Check name="isActive" label={t.admin.fields.active} defaultChecked={q?.isActive ?? true} />
    </>
  );
}

export default async function FaqAdmin() {
  await requireAdmin();
  const { t } = await getT();
  const faqs = await prisma.faq.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title={t.admin.faq.title} />
      <div className="space-y-4">
        {faqs.map((q) => (
          <div key={q.id} className="card p-5">
            <div className="mb-2 flex justify-end"><form action={deleteFaq}><input type="hidden" name="id" value={q.id} /><ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton></form></div>
            <ActionForm action={saveFaq}><FaqFields q={q} t={t} /><SubmitButton className="btn-outline btn-sm">{t.common.save}</SubmitButton></ActionForm>
          </div>
        ))}
        <div className="card border-dashed p-5">
          <h2 className="mb-3 font-semibold">{t.admin.faq.new}</h2>
          <ActionForm action={saveFaq} resetOnSuccess><FaqFields t={t} /><SubmitButton>{t.common.add}</SubmitButton></ActionForm>
        </div>
      </div>
    </>
  );
}
