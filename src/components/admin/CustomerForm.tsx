"use client";
import type { Customer } from "@prisma/client";
import { ActionForm, SubmitButton } from "./ActionForm";
import { Field, Check } from "./ui";
import { useT } from "@/lib/i18n/client";
import { saveCustomer } from "@/app/admin/(panel)/customers/actions";

export function CustomerForm({ c }: { c?: Customer }) {
  const { t } = useT();
  const f = t.admin.customers;
  return (
    <ActionForm action={saveCustomer} className="card p-5">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={f.name}><input name="name" defaultValue={c?.name} required maxLength={100} className="input" /></Field>
        <Field label={f.phone} hint={t.checkout.phoneHint}><input name="phone" type="tel" defaultValue={c?.phone} required className="input" /></Field>
        <Field label={f.address} className="sm:col-span-2"><input name="address" defaultValue={c?.address ?? ""} maxLength={300} className="input" /></Field>
        <Field label={f.notes} className="sm:col-span-2"><textarea name="notes" rows={4} defaultValue={c?.notes ?? ""} className="input" /></Field>
      </div>
      <Check name="marketingConsent" label={f.consent} hint={f.consentHint} defaultChecked={c?.marketingConsent ?? false} />
      {c?.telegramChatId && <p className="text-xs text-muted">Telegram chat: {c.telegramChatId}</p>}
      <SubmitButton>{t.common.save}</SubmitButton>
    </ActionForm>
  );
}
