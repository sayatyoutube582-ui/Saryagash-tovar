import { formatKZT, cn } from "@/lib/format";

export function Price({ price, listPrice, size = "md" }: { price: number; listPrice: number; size?: "md" | "lg" }) {
  const sale = price < listPrice;
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn("font-semibold text-ink", size === "lg" ? "text-3xl" : "text-lg", sale && "text-sage-700")}>
        {formatKZT(price)}
      </span>
      {sale && <span className={cn("text-muted line-through", size === "lg" ? "text-base" : "text-sm")}>{formatKZT(listPrice)}</span>}
    </div>
  );
}
