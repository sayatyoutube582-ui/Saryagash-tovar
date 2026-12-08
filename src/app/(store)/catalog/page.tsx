import Link from "next/link";
import type { Metadata } from "next";
import { SlidersHorizontal, X } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { getCategories, searchProducts, type CatalogQuery } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { cn } from "@/lib/format";

export const metadata: Metadata = { title: "Каталог" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { t, lang } = await getT();
  const sortRaw = one(sp.sort);
  const query: CatalogQuery = {
    category: one(sp.category) || undefined,
    q: one(sp.q) || undefined,
    sort: (["new", "price_asc", "price_desc", "name"].includes(sortRaw) ? sortRaw : "new") as CatalogQuery["sort"],
    min: parseInt(one(sp.min)) || undefined,
    max: parseInt(one(sp.max)) || undefined,
    inStock: one(sp.inStock) === "1",
    page: parseInt(one(sp.page)) || 1,
  };
  const [categories, result] = await Promise.all([getCategories(), searchProducts(query, lang)]);
  const current = categories.find((c) => c.slug === query.category);

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { category: query.category, q: query.q, sort: sortRaw || undefined, min: one(sp.min), max: one(sp.max), inStock: query.inStock ? "1" : undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return `/catalog${s ? "?" + s : ""}`;
  };

  return (
    <div className="container-x py-10">
      <div className="mb-8">
        <h1 className="heading text-3xl font-semibold sm:text-4xl">{current ? pick(current, "name", lang) : t.catalog.title}</h1>
        {current && pick(current, "description", lang) && <p className="mt-2 max-w-2xl text-muted">{pick(current, "description", lang)}</p>}
      </div>

      {/* Category chips */}
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={href({ category: undefined, page: undefined })} className={cn("badge whitespace-nowrap border px-4 py-2 text-sm", !query.category ? "border-sage-700 bg-sage-700 text-white" : "border-line bg-white hover:border-sage-300")}>
          {t.common.all}
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={href({ category: c.slug, page: undefined })}
            className={cn("badge whitespace-nowrap border px-4 py-2 text-sm", query.category === c.slug ? "border-sage-700 bg-sage-700 text-white" : "border-line bg-white hover:border-sage-300")}
          >
            {pick(c, "name", lang)}
          </Link>
        ))}
      </div>

      {/* Filters */}
      <form action="/catalog" className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto_auto] lg:items-end">
        {query.category && <input type="hidden" name="category" value={query.category} />}
        <div>
          <label className="label" htmlFor="q">{t.common.search}</label>
          <input id="q" name="q" defaultValue={query.q} className="input" placeholder={t.common.searchPlaceholder} />
        </div>
        <div>
          <label className="label" htmlFor="sort">{t.catalog.sort}</label>
          <AutoSubmitSelect id="sort" name="sort" defaultValue={query.sort} className="input">
            <option value="new">{t.catalog.sortNew}</option>
            <option value="price_asc">{t.catalog.sortPriceAsc}</option>
            <option value="price_desc">{t.catalog.sortPriceDesc}</option>
            <option value="name">{t.catalog.sortName}</option>
          </AutoSubmitSelect>
        </div>
        <div>
          <label className="label" htmlFor="min">{t.catalog.priceRange}, ₸ {t.common.from}</label>
          <input id="min" name="min" type="number" min={0} inputMode="numeric" defaultValue={one(sp.min)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="max">{t.common.to}</label>
          <input id="max" name="max" type="number" min={0} inputMode="numeric" defaultValue={one(sp.max)} className="input" />
        </div>
        <label className="flex items-center gap-2 py-2.5 text-sm">
          <input type="checkbox" name="inStock" value="1" defaultChecked={query.inStock} className="h-4 w-4 accent-sage-700" />
          {t.catalog.inStockOnly}
        </label>
        <button className="btn-primary"><SlidersHorizontal className="h-4 w-4" />{t.common.apply}</button>
      </form>

      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span>{t.catalog.found}: {result.total}</span>
        {(query.q || query.min || query.max || query.inStock) && (
          <Link href={href({ q: undefined, min: undefined, max: undefined, inStock: undefined })} className="inline-flex items-center gap-1 hover:text-ink">
            <X className="h-4 w-4" /> {t.common.reset}
          </Link>
        )}
      </div>

      {result.items.length === 0 ? (
        <div className="card p-12 text-center text-muted">{result.total === 0 && !query.q && !query.category ? t.home.emptyCatalog : t.common.noResults}</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label={t.common.page}>
          {result.page > 1 && <Link className="btn-outline btn-sm" href={href({ page: String(result.page - 1) })}>{t.common.prev}</Link>}
          <span className="px-3 text-sm text-muted">{result.page} / {result.pages}</span>
          {result.page < result.pages && <Link className="btn-outline btn-sm" href={href({ page: String(result.page + 1) })}>{t.common.next}</Link>}
        </nav>
      )}
    </div>
  );
}
