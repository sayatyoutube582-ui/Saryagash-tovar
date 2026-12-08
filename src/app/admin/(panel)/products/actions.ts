"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { productSchema, fdBool, fdObj } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { zodFieldErrors, type ActionState } from "@/lib/action";
import { deleteOrphanImages } from "@/lib/images";

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "product";
  let slug = root;
  for (let i = 2; i < 500; i++) {
    const ex = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!ex || ex.id === excludeId) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveProduct(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (fd.get("id") as string) || null;
  const raw = fdObj(fd);
  const parsed = productSchema.safeParse({
    ...raw,
    featured: fdBool(fd, "featured"),
    isActive: fdBool(fd, "isActive"),
    imageIds: fd.getAll("imageIds").map(String),
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const { imageIds, slug: slugInput, ...d } = parsed.data;
  const slug = await uniqueSlug(slugInput || d.nameRu || d.nameKk, id ?? undefined);
  if (d.categoryId && !(await prisma.category.findUnique({ where: { id: d.categoryId } }))) d.categoryId = null;
  const validImages = await prisma.storedImage.findMany({ where: { id: { in: imageIds } }, select: { id: true } });
  const valid = new Set(validImages.map((i) => i.id));
  const images = imageIds.filter((i) => valid.has(i)).map((imageId, sortOrder) => ({ imageId, sortOrder }));

  let savedId = id;
  try {
    if (id) {
      const before = await prisma.productImage.findMany({ where: { productId: id }, select: { imageId: true } });
      await prisma.$transaction([
        prisma.productImage.deleteMany({ where: { productId: id } }),
        prisma.product.update({ where: { id }, data: { ...d, slug, images: { create: images } } }),
      ]);
      await deleteOrphanImages(before.map((b) => b.imageId).filter((x) => !valid.has(x)));
    } else {
      const p = await prisma.product.create({ data: { ...d, slug, images: { create: images } } });
      savedId = p.id;
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { fieldErrors: { sku: "SKU already exists" } };
    throw e;
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${savedId}?created=1`);
  return { ok: true };
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const imgs = await prisma.productImage.findMany({ where: { productId: id }, select: { imageId: true } });
  // Order items keep their product name/price snapshot; their productId becomes null.
  await prisma.product.delete({ where: { id } }).catch(() => null);
  await deleteOrphanImages(imgs.map((i) => i.imageId));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function quickStock(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const stock = parseInt(String(fd.get("stock") || ""), 10);
  if (!Number.isFinite(stock) || stock < -100000 || stock > 1000000) return;
  await prisma.product.update({ where: { id }, data: { stock } });
  revalidatePath("/admin/products");
}
