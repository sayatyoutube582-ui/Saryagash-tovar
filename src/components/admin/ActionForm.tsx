"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { ActionState } from "@/lib/action";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/format";

const PendingCtx = createContext(false);

export function SubmitButton({ children, className = "btn-primary", pendingText }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const pending = useContext(PendingCtx);
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}

/**
 * Form bound to a server action returning ActionState; shows errors and a "saved" notice.
 * Submits via onSubmit (not the `action` prop) so React does not auto-reset the fields —
 * the user's input survives validation errors.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const { t } = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form
      ref={ref}
      className={cn("space-y-4", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
        const fd = new FormData(e.currentTarget, submitter);
        startTransition(() => formAction(fd));
      }}
    >
      <PendingCtx.Provider value={pending}>{children}</PendingCtx.Provider>
      {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.fieldErrors && Object.keys(state.fieldErrors).length > 0 && (
        <ul className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {Object.entries(state.fieldErrors).map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}
        </ul>
      )}
      {state?.ok && !pending && (
        <p className="flex items-center gap-2 rounded-xl bg-sage-50 px-3 py-2 text-sm text-sage-700">
          <CheckCircle2 className="h-4 w-4" /> {state.message || t.common.saved}
        </p>
      )}
    </form>
  );
}
