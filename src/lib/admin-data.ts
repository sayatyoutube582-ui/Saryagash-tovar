import "server-only";
import { prisma } from "./db";
import { bestPrice } from "./pricing";
import { liveAutoDiscounts } from "./catalog";
import type { PickProduct } from "@/components/admin/OrderEditor";

export async function pickProducts(): Promise<PickProduct[]> {
  const [products, discounts] = await Promise.all([
    prisma.product.findMany({ orderBy: { nameRu: "asc" }, take: 2000 }),
    liveAutoDiscounts(),
  ]);
  return products.map((p) => ({
    id: p.id,
    name: p.nameRu || p.nameKk,
    sku: p.sku,
    price: p.price,
    salePrice: bestPrice(p, discounts).price,
    cost: p.cost,
    stock: p.stock,
    auto: p.availability === "AUTO",
  }));
}
