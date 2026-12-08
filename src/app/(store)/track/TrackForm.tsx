"use client";
import { useActionState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { trackOrder, type TrackState } from "./actions";

export function TrackForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={action} className="card space-y-4 p-6">
      <label className="block">
        <span className="label">{t.extra.orderNumber}</span>
        <input name="number" inputMode="numeric" required placeholder="12" className="input" />
      </label>
      <label className="block">
        <span className="label">{t.extra.phone}</span>
        <input name="phone" type="tel" required placeholder="+7 7XX XXX XX XX" className="input" />
      </label>
      {state.error && <p className="text-sm text-red-600" role="alert">{t.extra[state.error]}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full"><Search className="h-4 w-4" /> {t.extra.check}</button>
    </form>
  );
}
