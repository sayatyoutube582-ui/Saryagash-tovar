import Link from "next/link";
import { ArrowRight, MessageCircle, Truck, HeartHandshake, Smartphone, Star } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { getSettings } from "@/lib/settings";
import { featuredProducts, getCategories, newestProducts, imageUrl } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { whatsappLink } from "@/lib/phone";
import { ProductCard } from "@/components/store/ProductCard";
import { CategoryIcon } from "@/components/store/CategoryIcon";

export default async function HomePage() {
  const { t, lang } = await getT();
  const [settings, categories, featured, newest, banners, reviews] = await Promise.all([
    getSettings(),
    getCategories(),
    featuredProducts(lang),
    newestProducts(lang),
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.review.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);
  const heroTitle = pick(settings, "heroTitle", lang) || t.home.heroTitle;
  const heroSubtitle = pick(settings, "heroSubtitle", lang) || t.home.heroSubtitle;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sage-50 via-cream to-gold-100/40" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sage-200/40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <span className="badge mb-5 border border-gold-300/60 bg-white/70 text-gold-600">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" /> {t.pages.city}
            </span>
            <h1 className="heading text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">{heroTitle}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className="btn-primary px-7 py-3.5 text-base">
                {t.home.shopNow} <ArrowRight className="h-4 w-4" />
              </Link>
              {settings.whatsapp && (
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-outline px-7 py-3.5 text-base">
                  <MessageCircle className="h-4 w-4 text-sage-600" /> {t.home.orderWhatsApp}
                </a>
              )}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="relative mx-auto aspect-[4/5] max-w-md">
              <div className="absolute inset-0 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-sage-200 to-sage-100" />
              <div className="absolute inset-0 -rotate-2 overflow-hidden rounded-[2.5rem] border border-white bg-white shadow-lift">
                {featured[0]?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={featured[0].image} alt={featured[0].name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-white to-sage-50 p-10 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-sage-100 text-sage-600">
                      <CategoryIcon slug="household" className="h-11 w-11" />
                    </div>
                    <p className="heading text-2xl">Moldir Tovar</p>
                    <p className="text-sm text-muted">{t.home.why3Text}</p>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-5 -left-6 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-lift">
                <Truck className="h-5 w-5 text-sage-600" />
                <span className="text-sm font-medium">{t.home.why1Title}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Banners */}
      {banners.length > 0 && (
        <section className="container-x mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {banners.map((b) => {
            const inner = (
              <div className="relative flex min-h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-sage-700 to-sage-800 p-6 text-white shadow-soft">
                {b.imageId && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(b.imageId)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                )}
                <div className="relative mt-auto">
                  <p className="heading text-xl font-semibold text-white">{pick(b, "title", lang)}</p>
                  {pick(b, "subtitle", lang) && <p className="mt-1 text-sm text-white/85">{pick(b, "subtitle", lang)}</p>}
                </div>
                <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-gold-300" />
              </div>
            );
            return b.link && b.link.startsWith("/") ? (
              <Link key={b.id} href={b.link} className="transition hover:-translate-y-0.5">{inner}</Link>
            ) : (
              <div key={b.id}>{inner}</div>
            );
          })}
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-x mt-16">
          <SectionTitle title={t.home.categories} href="/catalog" more={t.common.viewAll} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/catalog?category=${c.slug}`}
                className="group card flex flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-0.5 hover:border-sage-200 hover:shadow-lift"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sage-50 text-sage-600 transition group-hover:bg-sage-600 group-hover:text-white">
                  <CategoryIcon slug={c.slug} />
                </span>
                <span className="text-sm font-medium leading-tight">{pick(c, "name", lang)}</span>
                <span className="text-xs text-muted">{c._count.products}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Products */}
      {featured.length > 0 && (
        <section className="container-x mt-16">
          <SectionTitle title={t.home.featured} href="/catalog" more={t.common.viewAll} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} p={p} t={t} />)}
          </div>
        </section>
      )}
      {newest.length > 0 ? (
        <section className="container-x mt-16">
          <SectionTitle title={t.home.newArrivals} href="/catalog?sort=new" more={t.common.viewAll} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {newest.map((p) => <ProductCard key={p.id} p={p} t={t} />)}
          </div>
        </section>
      ) : (
        <section className="container-x mt-16">
          <div className="card p-10 text-center text-muted">{t.home.emptyCatalog}</div>
        </section>
      )}

      {/* Why us */}
      <section className="container-x mt-20">
        <h2 className="heading mb-8 text-center text-3xl font-semibold">{t.home.whyUs}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [Truck, t.home.why1Title, t.home.why1Text],
            [HeartHandshake, t.home.why2Title, t.home.why2Text],
            [Smartphone, t.home.why3Title, t.home.why3Text],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Truck;
            return (
              <div key={i} className="card p-6">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gold-100 text-gold-600">
                  <I className="h-6 w-6" />
                </span>
                <h3 className="font-semibold">{title as string}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reviews (only genuine ones entered by the admin) */}
      {reviews.length > 0 && (
        <section className="container-x mt-20">
          <SectionTitle title={t.home.reviewsTitle} href="/reviews" more={t.common.viewAll} />
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="card p-6">
                {r.rating && (
                  <div className="mb-3 flex gap-0.5 text-gold-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4" fill={i < r.rating! ? "currentColor" : "none"} />
                    ))}
                  </div>
                )}
                <blockquote className="text-sm leading-relaxed text-ink">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-muted">— {r.authorName}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      {settings.whatsapp && (
        <section className="container-x mt-20">
          <div className="relative overflow-hidden rounded-3xl bg-sage-800 px-6 py-12 text-center text-white sm:px-12">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gold-500/20 blur-2xl" />
            <h2 className="heading text-3xl font-semibold text-white">{t.home.why2Title}</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/80">{t.home.why2Text}</p>
            <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-7 px-7 py-3.5 text-base">
              <MessageCircle className="h-4 w-4" /> {t.home.orderWhatsApp}
            </a>
          </div>
        </section>
      )}
    </>
  );
}

function SectionTitle({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="heading text-2xl font-semibold sm:text-3xl">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-sage-700 hover:text-sage-800">
        {more} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
