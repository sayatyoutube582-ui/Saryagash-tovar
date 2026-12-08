import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/format";
import { PageHeader, Field } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { saveBusinessSettings, changePassword, addAdmin, toggleAdmin } from "./actions";

export default async function SettingsPage() {
  const me = await requireAdmin();
  const { t, lang } = await getT();
  const s = await getSettings();
  const st = t.admin.settings;
  const admins = me.role === "OWNER" ? await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } }) : [];
  const ru = lang === "ru";
  const input = (name: keyof typeof s, label: string, opts: { type?: string; hint?: string; rows?: number; placeholder?: string } = {}) => (
    <Field label={label} hint={opts.hint}>
      {opts.rows ? (
        <textarea name={name} defaultValue={s[name]} rows={opts.rows} className="input" placeholder={opts.placeholder} />
      ) : (
        <input name={name} defaultValue={s[name]} type={opts.type ?? "text"} className="input" placeholder={opts.placeholder} />
      )}
    </Field>
  );
  return (
    <>
      <PageHeader title={st.title} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <ActionForm action={saveBusinessSettings} className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="font-semibold">{st.contacts}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("storeName", st.business)}
              {input("phone", t.pages.phone, { type: "tel", placeholder: "+7 7XX XXX XX XX" })}
              {input("whatsapp", "WhatsApp", { hint: ru ? "Номер в международном формате, напр. 77011234567" : "Халықаралық форматтағы нөмір, мыс. 77011234567", placeholder: "77XXXXXXXXX" })}
              {input("telegramUsername", "Telegram username", { placeholder: "@username" })}
              {input("instagram", "Instagram", { placeholder: "@username" })}
              {input("kaspiPhone", ru ? "Kaspi: номер для перевода" : "Kaspi: аударым нөмірі", { type: "tel", placeholder: "8 7XX XXX XX XX", hint: ru ? "Показывается в Telegram-боте при оплате через Kaspi. Пусто — оплата Kaspi в боте выключена." : "Telegram ботта Kaspi арқылы төлегенде көрсетіледі. Бос болса — боттағы Kaspi төлемі өшірулі." })}
              {input("kaspiName", ru ? "Kaspi: имя получателя" : "Kaspi: алушының аты", { placeholder: ru ? "напр. Саят Е." : "мыс. Саят Е." })}
              {input("addressKk", `${t.pages.address} (KZ)`)}
              {input("addressRu", `${t.pages.address} (RU)`)}
              {input("workingHoursKk", `${t.pages.workingHours} (KZ)`)}
              {input("workingHoursRu", `${t.pages.workingHours} (RU)`)}
            </div>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="font-semibold">{st.delivery}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("deliveryFee", `${t.pages.deliveryFee}, ₸`, { type: "number" })}
              {input("freeDeliveryFrom", `${t.pages.freeDeliveryFrom} ${t.common.from}, ₸`, { type: "number", hint: "0 = —" })}
              {input("deliveryInfoKk", `${t.nav.delivery} (KZ)`, { rows: 4 })}
              {input("deliveryInfoRu", `${t.nav.delivery} (RU)`, { rows: 4 })}
              {input("pickupInfoKk", `${t.pages.pickup} (KZ)`, { rows: 2 })}
              {input("pickupInfoRu", `${t.pages.pickup} (RU)`, { rows: 2 })}
            </div>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="font-semibold">{st.homepage}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("heroTitleKk", "Hero (KZ)", { placeholder: t.home.heroTitle })}
              {input("heroTitleRu", "Hero (RU)", { placeholder: "Чистота и забота для вашего дома" })}
              {input("heroSubtitleKk", "Hero subtitle (KZ)", { rows: 2 })}
              {input("heroSubtitleRu", "Hero subtitle (RU)", { rows: 2 })}
            </div>
          </section>
          <SubmitButton>{t.common.save}</SubmitButton>
        </ActionForm>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{st.changePassword}</h2>
            <ActionForm action={changePassword}>
              <Field label={st.currentPassword}><input name="current" type="password" autoComplete="current-password" required className="input" /></Field>
              <Field label={st.newPassword}><input name="next" type="password" autoComplete="new-password" minLength={10} required className="input" /></Field>
              <SubmitButton className="btn-outline">{st.changePassword}</SubmitButton>
            </ActionForm>
          </section>
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">{st.admins}</h2>
            {me.role !== "OWNER" ? (
              <p className="text-sm text-muted">{st.onlyOwner}</p>
            ) : (
              <>
                <ul className="mb-4 divide-y divide-line text-sm">
                  {admins.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <p className={a.isActive ? "font-medium" : "font-medium text-muted line-through"}>{a.name} <span className="text-xs text-muted">({a.role})</span></p>
                        <p className="truncate text-xs text-muted">{a.email}{a.lastLoginAt ? ` · ${formatDate(a.lastLoginAt)}` : ""}</p>
                      </div>
                      {a.id !== me.id && (
                        <form action={toggleAdmin}><input type="hidden" name="id" value={a.id} /><button className="btn-outline btn-sm">{a.isActive ? "⏸" : "▶"}</button></form>
                      )}
                    </li>
                  ))}
                </ul>
                <ActionForm action={addAdmin} resetOnSuccess>
                  <h3 className="text-sm font-semibold">{st.addAdmin}</h3>
                  <input name="name" placeholder={t.admin.customers.name} required className="input" />
                  <input name="email" type="email" placeholder="Email" required className="input" />
                  <input name="password" type="password" placeholder={st.newPassword} minLength={10} required autoComplete="new-password" className="input" />
                  <select name="role" className="input"><option value="MANAGER">MANAGER</option><option value="OWNER">OWNER</option></select>
                  <SubmitButton className="btn-outline">{t.common.add}</SubmitButton>
                </ActionForm>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
