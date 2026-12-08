"use server";
import { revalidatePath } from "next/cache";
import type { Availability, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export type ImportResult = { created: number; updated: number; skipped: { row: number; reason: string }[] };

const truthy = (v: string) => ["1", "true", "yes", "да", "иә", "y"].includes(v.trim().toLowerCase());
const int = (v: string | undefined) => {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v.replace(/[\s ₸]/g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n) : NaN;
};

export async function importProducts(rows: Record<string, string>[]): Promise<ImportResult> {
  await requireAdmin();
  const result: ImportResult = { created: 0, updated: 0, skipped: [] };
  if (!Array.isArray(rows) || rows.length > 3000) {
    result.skipped.push({ row: 0, reason: "max 3000 rows" });
    return result;
  }
  const categories = await prisma.category.findMany();
  const findCat = (v: string) => {
    const s = v.trim().toLowerCase();
    if (!s) return undefined;
    return categories.find((c) => c.slug === s || c.nameKk.toLowerCase() === s || c.nameRu.toLowerCase() === s);
  };

  for (const [idx, raw] of rows.entries()) {
    const rowNo = idx + 2; // header is row 1
    const r: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw ?? {})) r[k.trim()] = typeof v === "string" ? v.trim().slice(0, 10000) : "";
    const price = int(r.price);
    const cost = int(r.cost);
    const stock = int(r.stock);
    const low = int(r.lowStockThreshold);
    if ([price, cost, stock, low].some((n) => n !== undefined && (Number.isNaN(n) || n! < -100000 || n! > 1e9))) {
      result.skipped.push({ row: rowNo, reason: "invalid number" });
      continue;
    }
    const availability = r.availability?.toUpperCase();
    if (availability && !["AUTO", "IN_STOCK", "ON_REQUEST", "UNAVAILABLE"].includes(availability)) {
      result.skipped.push({ row: rowNo, reason: "invalid availability" });
      continue;
    }
    let cat: string | null | undefined = undefined;
    if (r.category) {
      const c = findCat(r.category);
      if (!c) {
        result.skipped.push({ row: rowNo, reason: `unknown category "${r.category}"` });
        continue;
      }
      cat = c.id;
    }

    const existing =
      (r.sku ? await prisma.product.findUnique({ where: { sku: r.sku } }) : null) ??
      (r.slug ? await prisma.product.findUnique({ where: { slug: slugify(r.slug) } }) : null);

    const data: Prisma.ProductUncheckedUpdateInput = {};
    for (const k of ["nameKk", "nameRu", "shortKk", "shortRu", "descriptionKk", "descriptionRu", "volume"] as const) {
      if (r[k]) data[k] = r[k];
    }
    if (price !== undefined) data.price = price;
    if (cost !== undefined) data.cost = cost;
    if (stock !== undefined) data.stock = stock;
    if (low !== undefined) data.lowStockThreshold = low;
    if (cat !== undefined) data.categoryId = cat;
    if (r.featured) data.featured = truthy(r.featured);
    if (r.isActive) data.isActive = truthy(r.isActive);
    if (availability) data.availability = availability as Availability;

    try {
      if (existing) {
        await prisma.product.update({ where: { id: existing.id }, data });
        result.updated++;
      } else {
        if (!r.nameKk && !r.nameRu) {
          result.skipped.push({ row: rowNo, reason: "name required" });
          continue;
        }
        if (price === undefined) {
          result.skipped.push({ row: rowNo, reason: "price required" });
          continue;
        }
        let slug = slugify(r.slug || r.nameRu || r.nameKk) || "product";
        if (await prisma.product.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}${idx}`;
        await prisma.product.create({
          data: {
            ...(data as Prisma.ProductUncheckedCreateInput),
            nameKk: r.nameKk || r.nameRu,
            nameRu: r.nameRu || r.nameKk,
            price,
            slug,
            sku: r.sku || null,
          },
        });
        result.created++;
      }
    } catch (e) {
      result.skipped.push({ row: rowNo, reason: (e as Error).message.slice(0, 120) });
    }
  }
  revalidatePath("/", "layout");
  return result;
}
