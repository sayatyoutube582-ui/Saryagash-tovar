import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight, MessageCircle } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { getProductBySlug, imageUrl, liveAutoDiscounts, relatedProducts, toCard } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/phone";
import { formatKZT } from "@/lib/format";
import { Gallery } from "@/components/store/Gallery";
import { Price } from "@/components/store/Price";
import { AvailabilityBadge } from "@/components/store/AvailabilityBadge";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import { ProductCard } from "@/components/store/ProductCard";
import { ShareButton } from "@/components/ui/ShareButton";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { lang } = await getT();
  const p = await getProductBySlug(slug);
  if (!p) return {};
  const title = pick(p, "name", lang);
  const description = pick(p, "short", lang) || undefined;
  const img = p.images[0] ? imageUrl(p.images[0].imageId) : undefined;
  return { title, description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title, description, images: img ? [img] : undefined, type: "website" } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const { t, lang } = await getT();
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [discounts, settings, related] = await Promise.all([liveAutoDiscounts(), getSettings(), relatedProducts(p, lang)]);
  const card = toCard(p, discounts, lang);
  const description = pick(p, "description", lang);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const url = `/product/${p.slug}`;
  const abs = (u: string) => (u.startsWith("http") ? u : `${site}${u}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: card.name,
    ...(card.short ? { description: card.short } : {}),
    ...(p.images.length ? { image: p.images.map((i) => abs(imageUrl(i.imageId))) } : {}),
    ...(p.sku ? { sku: p.sku } : {}),
    brand: { "@type": "Brand", name: "Ersağ" },
    offers: {
      "@type": "Offer",
      url: abs(url),
      priceCurrency: "KZT",
      price: card.price,
      availability: card.availability === "out" || card.availability === "unavailable" ? "https://schema.org/OutOfStock" : card.availability === "request" ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: settings.storeName },
    },
  };
  const waText = `${lang === "kk" ? "Сәлеметсіз бе! Осы тауар бойынша сұрағым бар" : "Здравствуйте! У меня вопрос по товару"}: ${card.name} (${formatKZT(card.price)})\n${site}${url}`;

  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/" className="hover:text-ink">{t.nav.home}</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/catalog" className="hover:text-ink">{t.nav.catalog}</Link>
        {p.category && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/catalog?category=${p.category.slug}`} className="hover:text-ink">{pick(p.category, "name", lang)}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={p.images.map((i) => imageUrl(i.imageId))} alt={card.name} noImage={t.product.noImage} />
        <div>
          {card.categoryName && <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold-600">{card.categoryName}</p>}
          <h1 className="heading text-3xl font-semibold leading-tight sm:text-4xl">{card.name}</h1>
          {card.short && <p className="mt-3 text-muted">{card.short}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Price price={card.price} listPrice={card.listPrice} size="lg" />
            <AvailabilityBadge a={card.availability} t={t} />
            {card.price < card.listPrice && <span className="badge bg-gold-500 text-white">{t.product.sale}</span>}
          </div>
          <div className="mt-8 max-w-md">
            <AddToCartButton product={card} withQty />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <MessageCircle className="h-4 w-4 text-sage-600" /> {t.product.askWhatsApp}
              </a>
            )}
            <ShareButton url={url} title={card.name} />
          </div>

          <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl border border-line bg-white p-5 text-sm">
            {p.volume && (<><dt className="text-muted">{t.product.volume}</dt><dd className="font-medium">{p.volume}</dd></>)}
            {p.sku && (<><dt className="text-muted">{t.product.sku}</dt><dd className="font-medium">{p.sku}</dd></>)}
            {card.categoryName && (<><dt className="text-muted">{t.product.category}</dt><dd className="font-medium">{card.categoryName}</dd></>)}
          </dl>

          <section className="mt-8">
            <h2 className="heading mb-3 text-xl font-semibold">{t.product.description}</h2>
            <div className="whitespace-pre-line text-sm leading-relaxed text-ink/90">{description || <span className="text-muted">{t.product.descriptionPending}</span>}</div>
          </section>
        </div>
      </div>

      {/* Mobile sticky buy bar */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 shadow-lift lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted">{card.name}</p>
            <Price price={card.price} listPrice={card.listPrice} />
          </div>
          <AddToCartButton product={card} className="shrink-0" />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="heading mb-6 text-2xl font-semibold">{t.product.related}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} t={t} />)}
          </div>
        </section>
      )}
    </div>
  );
}
