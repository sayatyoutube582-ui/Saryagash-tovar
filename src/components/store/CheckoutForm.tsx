"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle, Store, Truck } from "lucide-react";
import { useCart } from "./CartProvider";
import { useQuote } from "./useQuote";
import { useT } from "@/lib/i18n/client";
import { formatKZT, cn } from "@/lib/format";
import { normalizePhone } from "@/lib/phone";

export function CheckoutForm({ hasWhatsApp, hasKaspi = false }: { hasWhatsApp: boolean; hasKaspi?: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const [method, setMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const { quote } = useQuote({ promo, method });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (ready && !items.length) {
    return (
      <div className="card p-12 text-center">
        <p className="mb-4 text-lg">{t.cart.empty}</p>
        <Link href="/catalog" className="btn-primary">{t.cart.continue}</Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const viaWhatsApp = submitter?.value === "wa";
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      address: String(fd.get("address") || "").trim(),
      note: String(fd.get("note") || "").trim(),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") || ""),
    };
    const errs: Record<string, string> = {};
    if (data.name.length < 2) errs.name = t.checkout.errors.name;
    if (!normalizePhone(data.phone)) errs.phone = t.checkout.errors.phone;
    if (method === "DELIVERY" && data.address.length < 3) errs.address = t.checkout.errors.address;
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...data,
          method,
          promo: promo || undefined,
          viaWhatsApp,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.error === "rate") setFormError(t.checkout.errors.rate);
        else if (body.error === "stock" || body.error === "unavailable" || body.error === "not_found") setFormError(t.checkout.errors.stock);
        else if (body.error === "promo") setFormError(t.checkout.promoInvalid);
        else if (body.error === "validation") {
          const fe: Record<string, string> = {};
          for (const f of body.fields as string[]) fe[f] = (t.checkout.errors as Record<string, string>)[f] ?? t.common.error;
          setErrors(fe);
        } else setFormError(t.common.error);
        setSubmitting(false);
        return;
      }
      clear();
      router.push(`/order/${body.token}${viaWhatsApp ? "?wa=1" : ""}`);
    } catch {
      setFormError(t.common.error);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]" noValidate>
      <div className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="heading text-xl font-semibold">{t.checkout.contact}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldBox name="name" error={errors.name} label={t.checkout.name}>
              <input id="name" name="name" autoComplete="name" className="input" maxLength={100} required />
            </FieldBox>
            <FieldBox name="phone" error={errors.phone} label={t.checkout.phone}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className="input" placeholder={t.checkout.phoneHint} required />
            </FieldBox>
          </div>
          {/* Honeypot for bots */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="heading text-xl font-semibold">{t.checkout.method}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["DELIVERY", Truck, t.checkout.deliveryOpt], ["PICKUP", Store, t.checkout.pickup]] as const).map(([m, Icon, label]) => (
              <button
                type="button"
                key={m}
                onClick={() => setMethod(m)}
                className={cn("flex items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-medium transition", method === m ? "border-sage-600 bg-sage-50" : "border-line hover:border-sage-200")}
                aria-pressed={method === m}
              >
                <Icon className="h-5 w-5 text-sage-600" /> {label}
              </button>
            ))}
          </div>
          {method === "DELIVERY" && (
            <FieldBox name="address" error={errors.address} label={t.checkout.address}>
              <textarea id="address" name="address" rows={2} className="input" maxLength={300} autoComplete="street-address" />
            </FieldBox>
          )}
          <FieldBox name="note" error={errors.note} label={`${t.checkout.note} (${t.common.optional})`}>
            <textarea id="note" name="note" rows={3} className="input" maxLength={1000} />
          </FieldBox>
        </section>

        <section className="card space-y-3 p-6 text-sm">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-sage-700" />
            <span className="text-muted">{t.checkout.consent}</span>
          </label>
          <p className="text-xs text-muted">{t.checkout.privacy}</p>
        </section>
      </div>

      <aside className="card h-fit p-6 lg:sticky lg:top-24">
        <ul className="mb-4 space-y-2 text-sm">
          {quote?.lines.map((l) => (
            <li key={l.productId} className={cn("flex justify-between gap-3", !l.available && "text-red-600 line-through")}>
              <span className="min-w-0 truncate">{l.name} × {l.quantity}</span>
              <span className="shrink-0">{formatKZT(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mb-4 flex gap-2">
          <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder={t.checkout.promo} className="input py-2" maxLength={40} aria-label={t.checkout.promo} />
          <button type="button" className="btn-outline btn-sm shrink-0" onClick={() => setPromo(promoInput.trim())}>{t.checkout.applyPromo}</button>
        </div>
        {promo && quote && (
          <p className={cn("-mt-2 mb-4 text-xs font-medium", quote.promoValid ? "text-sage-700" : "text-red-600")}>
            {quote.promoValid ? t.checkout.promoApplied : t.checkout.promoInvalid}
          </p>
        )}
        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">{t.cart.subtotal}</dt><dd>{quote ? formatKZT(quote.subtotal) : "…"}</dd></div>
          {quote && quote.discount > 0 && <div className="flex justify-between text-sage-700"><dt>{t.cart.discount}</dt><dd>−{formatKZT(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">{t.cart.delivery}</dt><dd>{quote ? formatKZT(quote.deliveryFee) : "…"}</dd></div>
          {method === "DELIVERY" && quote && quote.freeDeliveryFrom > 0 && (
            <p className="text-xs text-muted">{formatKZT(quote.freeDeliveryFrom)} {t.common.from} — {t.checkout.freeFrom}</p>
          )}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>{t.cart.total}</dt><dd>{quote ? formatKZT(quote.total) : "…"}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted">{hasKaspi ? t.extra.payKaspiNote : t.checkout.payment}</p>
        {formError && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
        <button type="submit" value="site" disabled={submitting || !quote} className="btn-primary mt-5 w-full py-3.5">
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? t.checkout.placing : t.checkout.placeOrder}
        </button>
        {hasWhatsApp && (
          <button type="submit" value="wa" disabled={submitting || !quote} className="btn-outline mt-3 w-full py-3">
            <MessageCircle className="h-4 w-4 text-sage-600" /> {t.checkout.placeOrderWhatsApp}
          </button>
        )}
      </aside>
    </form>
  );
}

function FieldBox({ name, label, children, error }: { name: string; label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
