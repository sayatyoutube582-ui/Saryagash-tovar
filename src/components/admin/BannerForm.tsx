"use client";
import type { Banner } from "@prisma/client";
import { ActionForm, SubmitButton } from "./ActionForm";
import { ImageUploader } from "./ImageUploader";
import { Field, Check } from "./ui";
import { useT } from "@/lib/i18n/client";
import { saveBanner } from "@/app/admin/(panel)/content-actions";

export function BannerForm({ b }: { b?: Banner }) {
  const { t } = useT();
  const f = t.admin.banners;
  return (
    <ActionForm action={saveBanner} resetOnSuccess={!b}>
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={f.titleKk}><input name="titleKk" defaultValue={b?.titleKk} required className="input" /></Field>
        <Field label={f.titleRu}><input name="titleRu" defaultValue={b?.titleRu} required className="input" /></Field>
        <Field label={f.subtitleKk}><input name="subtitleKk" defaultValue={b?.subtitleKk ?? ""} className="input" /></Field>
        <Field label={f.subtitleRu}><input name="subtitleRu" defaultValue={b?.subtitleRu ?? ""} className="input" /></Field>
        <Field label={f.link}><input name="link" defaultValue={b?.link ?? ""} placeholder="/catalog?category=laundry" className="input" /></Field>
        <Field label={t.admin.fields.sortOrder}><input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className="input" /></Field>
      </div>
      <Field label={f.image}><div className="max-w-xs"><ImageUploader name="imageId" initial={b?.imageId ? [b.imageId] : []} max={1} label={t.admin.fields.uploadImages} deleteLabel={t.common.delete} /></div></Field>
      <Check name="isActive" label={t.admin.fields.active} defaultChecked={b?.isActive ?? true} />
      <SubmitButton className={b ? "btn-outline btn-sm" : "btn-primary"}>{b ? t.common.save : t.common.create}</SubmitButton>
    </ActionForm>
  );
}
