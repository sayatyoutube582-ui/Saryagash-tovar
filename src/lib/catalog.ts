import "server-only";
import type { Discount, Prisma, Product, ProductImage, Category } from "@prisma/client";
import { prisma } from "./db";
import { availabilityOf, bestPrice, canPurchase, isDiscountLive, maxQty, discountApplies, applyDiscount, type Availability } from "./pricing";
import { pick, type Lang } from "./i18n/dict";
import { getSettings, intSetting } from "./settings";

export const imageUrl = (id: string) => `/api/images/${id}`;

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  short: string;
  volume: string | null;
  price: number;
  listPrice: number;
  image: string | null;
  availability: Availability;
  maxQty: number;
  categoryName: string | null;
  featured: boolean;
};

export async function liveAutoDiscounts(): Promise<Discount[]> {
  const ds = await prisma.discount.findMany({ where: { code: null, isActive: true } });
  return ds.filter((d) => isDiscountLive(d));
}

type ProductWithRels = Product & { images: ProductImage[]; category: Category | null };

export function toCard(p: ProductWithRels, discounts: Discount[], lang: Lang): CardProduct {
  const { price } = bestPrice(p, discounts);
  const sorted = [...p.images].sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    id: p.id,
    slug: p.slug,
    name: pick(p, "name", lang),
    short: pick(p, "short", lang),
    volume: p.volume,
    price,
    listPrice: p.price,
    image: sorted[0] ? imageUrl(sorted[0].imageId) : null,
    availability: availabilityOf(p),
    maxQty: maxQty(p),
    categoryName: p.category ? pick(p.category, "name", lang) : null,
    featured: p.featured,
  };
}

const include = { images: true, category: true } as const;
const publicWhere: Prisma.ProductWhereInput = { isActive: true, OR: [{ categoryId: null }, { category: { isActive: true } }] };

export async function getCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { nameRu: "asc" }],
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
}

export type CatalogQuery = {
  category?: string;
  q?: string;
  sort?: "new" | "price_asc" | "price_desc" | "name";
  min?: number;
  max?: number;
  inStock?: boolean;
  page?: number;
};

export const PAGE_SIZE = 24;

export async function searchProducts(query: CatalogQuery, lang: Lang) {
  const where: Prisma.ProductWhereInput = { AND: [publicWhere] };
  const and = where.AND as Prisma.ProductWhereInput[];
  if (query.category) and.push({ category: { slug: query.category } });
  if (query.q) {
    const q = query.q.trim().slice(0, 100);
    and.push({
      OR: [
        { nameKk: { contains: q, mode: "insensitive" } },
        { nameRu: { contains: q, mode: "insensitive" } },
        { shortKk: { contains: q, mode: "insensitive" } },
        { shortRu: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (query.min) and.push({ price: { gte: query.min } });
  if (query.max) and.push({ price: { lte: query.max } });
  if (query.inStock) {
    and.push({
      availability: { not: "UNAVAILABLE" },
      OR: [{ availability: { in: ["IN_STOCK", "ON_REQUEST"] } }, { stock: { gt: 0 } }],
    });
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "price_asc"
      ? [{ price: "asc" }]
      : query.sort === "price_desc"
        ? [{ price: "desc" }]
        : query.sort === "name"
          ? [{ [lang === "kk" ? "nameKk" : "nameRu"]: "asc" }]
          : [{ featured: "desc" }, { createdAt: "desc" }];
  const page = Math.max(1, query.page || 1);
  const [items, total, discounts] = await Promise.all([
    prisma.product.findMany({ where, include, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.product.count({ where }),
    liveAutoDiscounts(),
  ]);
  return { items: items.map((p) => toCard(p, discounts, lang)), total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function featuredProducts(lang: Lang, take = 8) {
  const [items, discounts] = await Promise.all([
    prisma.product.findMany({ where: { ...publicWhere, featured: true }, include, orderBy: { updatedAt: "desc" }, take }),
    liveAutoDiscounts(),
  ]);
  return items.map((p) => toCard(p, discounts, lang));
}

export async function newestProducts(lang: Lang, take = 8) {
  const [items, discounts] = await Promise.all([
    prisma.product.findMany({ where: publicWhere, include, orderBy: { createdAt: "desc" }, take }),
    liveAutoDiscounts(),
  ]);
  return items.map((p) => toCard(p, discounts, lang));
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, ...publicWhere },
    include: { images: { orderBy: { sortOrder: "asc" } }, category: true },
  });
}

export async function relatedProducts(p: { id: string; categoryId: string | null }, lang: Lang) {
  if (!p.categoryId) return [];
  const [items, discounts] = await Promise.all([
    prisma.product.findMany({
      where: { ...publicWhere, categoryId: p.categoryId, id: { not: p.id } },
      include,
      take: 4,
      orderBy: { featured: "desc" },
    }),
    liveAutoDiscounts(),
  ]);
  return items.map((x) => toCard(x, discounts, lang));
}

// ───────── Cart quote (server-calculated prices; client never decides prices) ─────────

export type QuoteLine = {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  price: number;
  listPrice: number;
  quantity: number;
  maxQty: number;
  available: boolean;
  lineTotal: number;
};

export async function quoteCart(
  items: { productId: string; quantity: number }[],
  opts: { lang: Lang; promoCode?: string; method?: "PICKUP" | "DELIVERY" },
) {
  const ids = [...new Set(items.map((i) => i.productId))].slice(0, 100);
  const [products, discounts, settings] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids }, ...publicWhere }, include }),
    liveAutoDiscounts(),
    getSettings(),
  ]);
  const code = (opts.promoCode || "").trim().toUpperCase();
  const promoRaw = code ? await prisma.discount.findUnique({ where: { code } }) : null;
  const promo = promoRaw && isDiscountLive(promoRaw) ? promoRaw : null;
  let promoApplied = false;

  const byId = new Map(products.map((p) => [p.id, p]));
  const lines: QuoteLine[] = [];
  for (const i of items) {
    const p = byId.get(i.productId);
    if (!p) continue;
    const card = toCard(p, discounts, opts.lang);
    let price = card.price;
    if (promo && discountApplies(promo, p)) {
      const pp = applyDiscount(p.price, promo);
      if (pp < price) {
        price = pp;
        promoApplied = true;
      }
    }
    const available = canPurchase(card.availability);
    const qty = Math.max(1, Math.min(Math.floor(i.quantity) || 1, card.maxQty || 1, 999));
    lines.push({
      productId: p.id,
      slug: p.slug,
      name: card.name,
      image: card.image,
      price,
      listPrice: p.price,
      quantity: qty,
      maxQty: card.maxQty,
      available,
      lineTotal: available ? price * qty : 0,
    });
  }
  const subtotal = lines.reduce((s, l) => s + (l.available ? l.listPrice * l.quantity : 0), 0);
  const goods = lines.reduce((s, l) => s + l.lineTotal, 0);
  const fee = intSetting(settings.deliveryFee);
  const freeFrom = intSetting(settings.freeDeliveryFrom);
  const deliveryFee = opts.method === "DELIVERY" ? (freeFrom > 0 && goods >= freeFrom ? 0 : fee) : 0;
  return {
    lines,
    subtotal,
    discount: subtotal - goods,
    goods,
    deliveryFee,
    total: goods + deliveryFee,
    freeDeliveryFrom: freeFrom,
    promoValid: code ? !!promo : null,
    promoApplied,
  };
}
