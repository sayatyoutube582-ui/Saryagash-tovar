"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, fdBool, fdObj } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { zodFieldErrors, type ActionState } from "@/lib/action";

export async function saveCategory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (fd.get("id") as string) || null;
  const parsed = categorySchema.safeParse({ ...fdObj(fd), isActive: fdBool(fd, "isActive") });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const { slug: s, ...d } = parsed.data;
  let slug = slugify(s || d.nameRu || d.nameKk) || "category";
  const clash = await prisma.category.findUnique({ where: { slug } });
  if (clash && clash.id !== id) slug = `${slug}-${Date.now().toString(36)}`;
  if (id) await prisma.category.update({ where: { id }, data: { ...d, slug } });
  else await prisma.category.create({ data: { ...d, slug } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await prisma.category.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  revalidatePath("/", "layout");
}
