"use client";
import { useT } from "@/lib/i18n/client";

/** Submit button that asks for confirmation; place inside a <form action={serverAction}>. */
export function ConfirmButton({ children, className = "btn-danger btn-sm", message }: { children: React.ReactNode; className?: string; message?: string }) {
  const { t } = useT();
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!confirm(message ?? t.common.confirmDelete)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
