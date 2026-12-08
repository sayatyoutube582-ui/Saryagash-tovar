import type { Availability } from "@/lib/pricing";
import type { Dict } from "@/lib/i18n/dict";
import { cn } from "@/lib/format";

export function AvailabilityBadge({ a, t, className }: { a: Availability; t: Dict; className?: string }) {
  const map: Record<Availability, [string, string]> = {
    in: [t.product.inStock, "bg-sage-100 text-sage-700"],
    low: [t.product.lowStock, "bg-gold-100 text-gold-600"],
    request: [t.product.onRequest, "bg-sky-50 text-sky-700"],
    out: [t.product.outOfStock, "bg-stone-100 text-stone-500"],
    unavailable: [t.product.unavailable, "bg-stone-100 text-stone-500"],
  };
  const [label, cls] = map[a];
  return (
    <span className={cn("badge", cls, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
