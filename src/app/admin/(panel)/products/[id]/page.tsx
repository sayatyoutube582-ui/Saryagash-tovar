import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { pick } from "@/lib/i18n/dict";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteProduct } from "../actions";

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { created } = await searchParams;
  const { t, lang } = await getT();
  const [product, categories, sold] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.orderItem.aggregate({ where: { productId: id, order: { status: "DELIVERED" } }, _sum: { quantity: true } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHeader title={pick(product, "name", lang) || t.admin.products.editTitle} back="/admin/products">
        <span className="text-sm text-muted">{t.admin.dash.sold}: {sold._sum.quantity ?? 0}</span>
        <Link href={`/product/${product.slug}`} target="_blank" className="btn-outline btn-sm"><ExternalLink className="h-3.5 w-3.5" />{t.admin.viewStore}</Link>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <ConfirmButton><Trash2 className="h-3.5 w-3.5" />{t.common.delete}</ConfirmButton>
        </form>
      </PageHeader>
      {created && <p className="mb-4 rounded-xl bg-sage-50 px-4 py-2 text-sm text-sage-700">✓ {t.common.saved}</p>}
      <ProductForm product={product} categories={categories} imageIds={product.images.map((i) => i.imageId)} />
    </>
  );
}
