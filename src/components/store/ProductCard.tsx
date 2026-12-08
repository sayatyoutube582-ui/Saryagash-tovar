import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { CardProduct } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n/dict";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { Price } from "./Price";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ p, t }: { p: CardProduct; t: Dict }) {
  const sale = p.price < p.listPrice;
  return (
    <article className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden bg-gradient-to-br from-sage-50 to-cream">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-sage-300">
            <ImageOff className="h-10 w-10" />
            <span className="text-xs">{t.product.noImage}</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {sale && (
            <span className="badge bg-gold-500 text-white shadow-soft">
              −{Math.round(((p.listPrice - p.price) / p.listPrice) * 100)}%
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {p.categoryName && <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">{p.categoryName}</span>}
        <Link href={`/product/${p.slug}`} className="line-clamp-2 font-medium leading-snug text-ink hover:text-sage-700">
          {p.name}
        </Link>
        {p.volume && <span className="text-xs text-muted">{p.volume}</span>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price price={p.price} listPrice={p.listPrice} />
          <AvailabilityBadge a={p.availability} t={t} />
        </div>
        <AddToCartButton product={p} className="mt-2" />
      </div>
    </article>
  );
}
