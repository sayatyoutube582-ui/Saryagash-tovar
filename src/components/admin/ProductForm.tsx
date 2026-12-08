"use client";
import type { Product, Category } from "@prisma/client";
import { ActionForm, SubmitButton } from "./ActionForm";
import { ImageUploader } from "./ImageUploader";
import { Field, Check } from "./ui";
import { useT } from "@/lib/i18n/client";
import { saveProduct } from "@/app/admin/(panel)/products/actions";
import { useState } from "react";
import { formatKZT } from "@/lib/format";

export function ProductForm({ product, categories, imageIds }: { product?: Product; categories: Category[]; imageIds: string[] }) {
  const { t, lang } = useT();
  const f = t.admin.fields;
  const [price, setPrice] = useState(product?.price ?? 0);
  const [cost, setCost] = useState(product?.cost ?? 0);
  const margin = price > 0 ? Math.round(((price - cost) / price) * 100) : 0;
  return (
    <ActionForm action={saveProduct}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <p className="rounded-xl bg-gold-100/60 px-4 py-3 text-xs text-gold-600">{t.admin.products.dataNotice}</p>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <Field label={f.nameKk}><input name="nameKk" defaultValue={product?.nameKk} className="input" maxLength={200} /></Field>
            <Field label={f.nameRu}><input name="nameRu" defaultValue={product?.nameRu} className="input" maxLength={200} /></Field>
            <Field label={f.shortKk}><input name="shortKk" defaultValue={product?.shortKk ?? ""} className="input" maxLength={300} /></Field>
            <Field label={f.shortRu}><input name="shortRu" defaultValue={product?.shortRu ?? ""} className="input" maxLength={300} /></Field>
            <Field label={f.descriptionKk}><textarea name="descriptionKk" defaultValue={product?.descriptionKk ?? ""} rows={7} className="input" /></Field>
            <Field label={f.descriptionRu}><textarea name="descriptionRu" defaultValue={product?.descriptionRu ?? ""} rows={7} className="input" /></Field>
          </section>
          <section className="card p-5">
            <h3 className="mb-3 font-semibold">{f.images}</h3>
            <ImageUploader name="imageIds" initial={imageIds} label={f.uploadImages} deleteLabel={t.admin.products.deleteImage} />
          </section>
        </div>
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label={f.price}><input name="price" type="number" min={0} required value={price} onChange={(e) => setPrice(+e.target.value)} className="input" /></Field>
              <Field label={f.cost}><input name="cost" type="number" min={0} value={cost} onChange={(e) => setCost(+e.target.value)} className="input" /></Field>
            </div>
            <p className="text-xs text-muted">{f.margin}: <b className={margin < 0 ? "text-red-600" : "text-sage-700"}>{formatKZT(price - cost)} ({margin}%)</b></p>
            <div className="grid grid-cols-2 gap-3">
              <Field label={f.stock}><input name="stock" type="number" defaultValue={product?.stock ?? 0} className="input" /></Field>
              <Field label={f.lowStockThreshold}><input name="lowStockThreshold" type="number" min={0} defaultValue={product?.lowStockThreshold ?? 3} className="input" /></Field>
            </div>
            <Field label={f.availability}>
              <select name="availability" defaultValue={product?.availability ?? "AUTO"} className="input">
                {(["AUTO", "IN_STOCK", "ON_REQUEST", "UNAVAILABLE"] as const).map((a) => <option key={a} value={a}>{t.admin.availability[a]}</option>)}
              </select>
            </Field>
            <Field label={f.category}>
              <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="input">
                <option value="">{f.noCategory}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{lang === "kk" ? c.nameKk : c.nameRu}</option>)}
              </select>
            </Field>
            <Check name="isActive" label={f.active} defaultChecked={product?.isActive ?? true} />
            <Check name="featured" label={f.featured} defaultChecked={product?.featured ?? false} />
          </section>
          <section className="card space-y-4 p-5">
            <Field label={f.sku}><input name="sku" defaultValue={product?.sku ?? ""} className="input" maxLength={60} /></Field>
            <Field label={f.volume}><input name="volume" defaultValue={product?.volume ?? ""} className="input" maxLength={60} /></Field>
            <Field label={f.slug} hint="auto"><input name="slug" defaultValue={product?.slug ?? ""} className="input" maxLength={100} /></Field>
          </section>
          <SubmitButton className="btn-primary w-full py-3">{t.common.save}</SubmitButton>
        </div>
      </div>
    </ActionForm>
  );
}
