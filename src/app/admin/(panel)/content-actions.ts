"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { discountSchema, fdBool, fdObj } from "@/lib/validation";
import { localDayStart } from "@/lib/finance";
import { zodFieldErrors, type ActionState } from "@/lib/action";
import { deleteOrphanImages } from "@/lib/images";

const done = () => {
  revalidatePath("/", "layout");
  return { ok: true } as const;
};

// ── Discounts ──
export async function saveDiscount(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = discountSchema.safeParse({ ...fdObj(fd), isActive: fdBool(fd, "isActive") });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const data = {
    name: d.name,
    code: d.code,
    type: d.type,
    value: d.value,
    isActive: d.isActive,
    productId: d.scope === "PRODUCT" ? d.productId : null,
    categoryId: d.scope === "CATEGORY" ? d.categoryId : null,
    startsAt: d.startsAt ? localDayStart(d.startsAt) : null,
    // end date is inclusive → stored as the start of the following day
    endsAt: d.endsAt && localDayStart(d.endsAt) ? new Date(localDayStart(d.endsAt)!.getTime() + 86400000 - 1) : null,
  };
  if (d.scope === "PRODUCT" && !data.productId) return { fieldErrors: { productId: "required" } };
  if (d.scope === "CATEGORY" && !data.categoryId) return { fieldErrors: { categoryId: "required" } };
  const id = (fd.get("id") as string) || null;
  try {
    if (id) await prisma.discount.update({ where: { id }, data });
    else await prisma.discount.create({ data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { fieldErrors: { code: "exists" } };
    throw e;
  }
  return done();
}
export async function deleteDiscount(fd: FormData) {
  await requireAdmin();
  await prisma.discount.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  revalidatePath("/", "layout");
}

// ── Banners ──
const bannerSchema = z.object({
  titleKk: z.string().trim().min(1).max(120),
  titleRu: z.string().trim().min(1).max(120),
  subtitleKk: z.string().trim().max(300).optional(),
  subtitleRu: z.string().trim().max(300).optional(),
  link: z.string().trim().max(200).regex(/^(\/[^\s]*)?$/, "must start with /").optional(),
  sortOrder: z.coerce.number().int().min(-1000).max(1000),
  imageId: z.string().max(40).optional(),
});
export async function saveBanner(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse({ ...fdObj(fd), imageId: fd.getAll("imageId")[0] ?? undefined });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const data = { ...d, subtitleKk: d.subtitleKk || null, subtitleRu: d.subtitleRu || null, link: d.link || null, imageId: d.imageId || null, isActive: fdBool(fd, "isActive") };
  if (data.imageId && !(await prisma.storedImage.findUnique({ where: { id: data.imageId }, select: { id: true } }))) data.imageId = null;
  const id = (fd.get("id") as string) || null;
  if (id) {
    const prev = await prisma.banner.findUnique({ where: { id } });
    await prisma.banner.update({ where: { id }, data });
    if (prev?.imageId && prev.imageId !== data.imageId) await deleteOrphanImages([prev.imageId]);
  } else await prisma.banner.create({ data });
  return done();
}
export async function deleteBanner(fd: FormData) {
  await requireAdmin();
  const b = await prisma.banner.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  if (b?.imageId) await deleteOrphanImages([b.imageId]);
  revalidatePath("/", "layout");
}

// ── Reviews (genuine only) ──
const reviewSchema = z.object({
  authorName: z.string().trim().min(1).max(100),
  text: z.string().trim().min(1).max(2000),
  rating: z.union([z.literal(""), z.coerce.number().int().min(1).max(5)]).optional(),
});
export async function saveReview(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = reviewSchema.safeParse(fdObj(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const data = { authorName: parsed.data.authorName, text: parsed.data.text, rating: typeof parsed.data.rating === "number" ? parsed.data.rating : null, isPublished: fdBool(fd, "isPublished") };
  const id = (fd.get("id") as string) || null;
  if (id) await prisma.review.update({ where: { id }, data });
  else await prisma.review.create({ data });
  return done();
}
export async function deleteReview(fd: FormData) {
  await requireAdmin();
  await prisma.review.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  revalidatePath("/", "layout");
}

// ── FAQ ──
const faqSchema = z.object({
  questionKk: z.string().trim().min(1).max(300),
  questionRu: z.string().trim().min(1).max(300),
  answerKk: z.string().trim().min(1).max(3000),
  answerRu: z.string().trim().min(1).max(3000),
  sortOrder: z.coerce.number().int().min(-1000).max(1000),
});
export async function saveFaq(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = faqSchema.safeParse(fdObj(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const data = { ...parsed.data, isActive: fdBool(fd, "isActive") };
  const id = (fd.get("id") as string) || null;
  if (id) await prisma.faq.update({ where: { id }, data });
  else await prisma.faq.create({ data });
  return done();
}
export async function deleteFaq(fd: FormData) {
  await requireAdmin();
  await prisma.faq.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  revalidatePath("/", "layout");
}
