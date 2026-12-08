import Link from "next/link";
import { cn } from "@/lib/format";

export function PageHeader({ title, children, back }: { title: string; children?: React.ReactNode; back?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {back && (
          <Link href={back} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:bg-sage-50" aria-label="Back">←</Link>
        )}
        <h1 className="heading text-2xl font-semibold sm:text-3xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Field({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-sage-700" />
      <span>
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function StatCard({ label, value, sub, tone = "default", icon }: { label: string; value: string; sub?: string; tone?: "default" | "green" | "gold" | "red"; icon?: React.ReactNode }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        {icon && <span className={cn("rounded-lg p-1.5", tone === "gold" ? "bg-gold-100 text-gold-600" : tone === "red" ? "bg-red-50 text-red-600" : "bg-sage-50 text-sage-600")}>{icon}</span>}
      </div>
      <p className={cn("mt-2 text-2xl font-semibold tabular-nums", tone === "red" && "text-red-600", tone === "green" && "text-sage-700")}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card p-10 text-center text-sm text-muted">{children}</div>;
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  const cls: Record<string, string> = {
    NEW: "bg-sky-50 text-sky-700",
    CONFIRMED: "bg-indigo-50 text-indigo-700",
    PREPARING: "bg-gold-100 text-gold-600",
    DELIVERED: "bg-sage-100 text-sage-700",
    CANCELLED: "bg-stone-100 text-stone-500",
    UNPAID: "bg-red-50 text-red-700",
    PARTIAL: "bg-gold-100 text-gold-600",
    PAID: "bg-sage-100 text-sage-700",
    REFUNDED: "bg-stone-100 text-stone-500",
  };
  return <span className={cn("badge whitespace-nowrap", cls[status] ?? "bg-stone-100 text-stone-600")}>{label}</span>;
}
