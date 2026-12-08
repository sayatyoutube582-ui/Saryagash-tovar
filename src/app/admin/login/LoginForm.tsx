"use client";
import { startTransition, useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { loginAction } from "./actions";
import { useT } from "@/lib/i18n/client";

export function LoginForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <div>
        <label className="label" htmlFor="email">{t.admin.email}</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">{t.admin.password}</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>}
      <button type="submit" className="btn-primary w-full py-3" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} {t.admin.login}
      </button>
    </form>
  );
}
