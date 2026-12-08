import Link from "next/link";
import { Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";
import { liveAutoDiscounts, imageUrl } from "@/lib/catalog";
import { bestPrice } from "@/lib/pricing";
import { PageHeader } from "@/components/admin/ui";
import { MarketingTools } from "@/components/admin/MarketingTools";

export default async function MarketingPage() {
  await requireAdmin();
  const { t } = await getT();
  const [products, discounts, settings, consented] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true }, orderBy: { nameRu: "asc" } }),
    liveAutoDiscounts(),
    getSettings(),
    prisma.customer.count({ where: { marketingConsent: true } }),
  ]);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (
    <>
      <PageHeader title={t.admin.marketing.title}>
        <Link href="/admin/customers?consent=1" className="btn-outline btn-sm"><Users className="h-3.5 w-3.5" />{t.admin.marketing.consentedCustomers}: {consented}</Link>
      </PageHeader>
      <MarketingTools
        site={site}
        whatsapp={settings.whatsapp}
        storeName={settings.storeName}
        products={products.map((p) => ({
          id: p.id, slug: p.slug, nameKk: p.nameKk, nameRu: p.nameRu, shortKk: p.shortKk ?? "", shortRu: p.shortRu ?? "", volume: p.volume ?? "",
          price: p.price, salePrice: bestPrice(p, discounts).price, image: p.images[0] ? imageUrl(p.images[0].imageId) : null, category: p.category?.nameRu ?? "",
        }))}
      />
    </>
  );
}
