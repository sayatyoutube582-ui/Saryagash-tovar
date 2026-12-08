import type { Review } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import type { Dict } from "@/lib/i18n/dict";
import { PageHeader, Field, Check } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { saveReview, deleteReview } from "../content-actions";

function ReviewFields({ r, t }: { r?: Review; t: Dict }) {
  const f = t.admin.reviews;
  return (
    <>
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Field label={f.author}><input name="authorName" defaultValue={r?.authorName} required className="input" /></Field>
        <Field label={f.rating}><input name="rating" type="number" min={1} max={5} defaultValue={r?.rating ?? ""} className="input" /></Field>
      </div>
      <Field label={f.text}><textarea name="text" rows={3} defaultValue={r?.text} required className="input" /></Field>
      <Check name="isPublished" label={f.published} defaultChecked={r?.isPublished ?? true} />
    </>
  );
}

export default async function ReviewsAdmin() {
  await requireAdmin();
  const { t } = await getT();
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title={t.admin.reviews.title} />
      <p className="mb-4 rounded-xl bg-gold-100/60 px-4 py-3 text-sm text-gold-600">{t.admin.reviews.notice}</p>
      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="mb-2 flex justify-end"><form action={deleteReview}><input type="hidden" name="id" value={r.id} /><ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton></form></div>
            <ActionForm action={saveReview}><ReviewFields r={r} t={t} /><SubmitButton className="btn-outline btn-sm">{t.common.save}</SubmitButton></ActionForm>
          </div>
        ))}
        <div className="card border-dashed p-5">
          <h2 className="mb-3 font-semibold">{t.admin.reviews.new}</h2>
          <ActionForm action={saveReview} resetOnSuccess><ReviewFields t={t} /><SubmitButton>{t.common.add}</SubmitButton></ActionForm>
        </div>
      </div>
    </>
  );
}
