"use client";
import { useState } from "react";
import type { Discount } from "@prisma/client";
import { ActionForm, SubmitButton } from "./ActionForm";
import { Field, Check } from "./ui";
import { useT } from "@/lib/i18n/client";
import { saveDiscount } from "@/app/admin/(panel)/content-actions";

const ymd = (d: Date | null | undefined) => (d ? new Date(d.getTime() + 5 * 3600000).toISOString().slice(0, 10) : "");

export function DiscountForm({ d, categories, products }: { d?: Discount; categories: { id: string; name: string }[]; products: { id: string; name: string }[] }) {
  const { t } = useT();
  const f = t.admin.discounts;
  const [scope, setScope] = useState(d?.productId ? "PRODUCT" : d?.categoryId ? "CATEGORY" : "ALL");
  return (
    <ActionForm action={saveDiscount} resetOnSuccess={!d}>
      {d && <input type="hidden" name="id" value={d.id} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={f.name}><input name="name" defaultValue={d?.name} required className="input" /></Field>
        <Field label={f.code} className="lg:col-span-1"><input name="code" defaultValue={d?.code ?? ""} className="input uppercase" maxLength={40} /></Field>
        <Field label={f.type}>
          <select name="type" defaultValue={d?.type ?? "PERCENT"} className="input">
            <option value="PERCENT">{f.percent}</option>
            <option value="FIXED">{f.fixed}</option>
          </select>
        </Field>
        <Field label={f.value}><input name="value" type="number" min={1} defaultValue={d?.value} required className="input" /></Field>
        <Field label={f.scope}>
          <select name="scope" value={scope} onChange={(e) => setScope(e.target.value)} className="input">
            <option value="ALL">{f.scopeAll}</option>
            <option value="CATEGORY">{f.scopeCategory}</option>
            <option value="PRODUCT">{f.scopeProduct}</option>
          </select>
        </Field>
        {scope === "CATEGORY" && (
          <Field label={f.scopeCategory}>
            <select name="categoryId" defaultValue={d?.categoryId ?? ""} className="input">
              <option value="">—</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        )}
        {scope === "PRODUCT" && (
          <Field label={f.scopeProduct}>
            <select name="productId" defaultValue={d?.productId ?? ""} className="input">
              <option value="">—</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
        )}
        <Field label={f.startsAt}><input type="date" name="startsAt" defaultValue={ymd(d?.startsAt)} className="input" /></Field>
        <Field label={f.endsAt}><input type="date" name="endsAt" defaultValue={ymd(d?.endsAt)} className="input" /></Field>
      </div>
      <Check name="isActive" label={f.active} defaultChecked={d?.isActive ?? true} />
      <SubmitButton className={d ? "btn-outline btn-sm" : "btn-primary"}>{d ? t.common.save : t.common.create}</SubmitButton>
    </ActionForm>
  );
}
