import type { Discount, Product } from "@prisma/client";

export type PricedProduct = Pick<Product, "id" | "price" | "categoryId">;

export function isDiscountLive(d: Pick<Discount, "isActive" | "startsAt" | "endsAt">, now = new Date()) {
  if (!d.isActive) return false;
  if (d.startsAt && d.startsAt > now) return false;
  if (d.endsAt && d.endsAt < now) return false;
  return true;
}

export function discountApplies(d: Pick<Discount, "productId" | "categoryId">, p: PricedProduct) {
  if (d.productId) return d.productId === p.id;
  if (d.categoryId) return d.categoryId === p.categoryId;
  return true; // store-wide
}

/** Unit price after a single discount; never below 0. */
export function applyDiscount(price: number, d: Pick<Discount, "type" | "value">) {
  const off = d.type === "PERCENT" ? Math.round((price * Math.min(Math.max(d.value, 0), 100)) / 100) : Math.max(d.value, 0);
  return Math.max(0, price - off);
}

/** Best (lowest) unit price from the applicable discounts. */
export function bestPrice(p: PricedProduct, discounts: Discount[], now = new Date()) {
  let price = p.price;
  let applied: Discount | null = null;
  for (const d of discounts) {
    if (!isDiscountLive(d, now) || !discountApplies(d, p)) continue;
    const candidate = applyDiscount(p.price, d);
    if (candidate < price) {
      price = candidate;
      applied = d;
    }
  }
  return { price, listPrice: p.price, discount: applied };
}

export type Availability = "in" | "low" | "out" | "request" | "unavailable";

export function availabilityOf(p: Pick<Product, "availability" | "stock" | "lowStockThreshold" | "isActive">): Availability {
  if (!p.isActive || p.availability === "UNAVAILABLE") return "unavailable";
  if (p.availability === "ON_REQUEST") return "request";
  if (p.availability === "IN_STOCK") return "in";
  if (p.stock <= 0) return "out";
  if (p.stock <= p.lowStockThreshold) return "low";
  return "in";
}

export function canPurchase(a: Availability) {
  return a === "in" || a === "low" || a === "request";
}

/** Max quantity a customer may order (stock-limited only for AUTO availability). */
export function maxQty(p: Pick<Product, "availability" | "stock">) {
  return p.availability === "AUTO" ? Math.max(0, p.stock) : 99;
}

export type BuiltLine = {
  productId: string | null;
  productName: string;
  listPrice: number;
  unitPrice: number;
  unitCost: number;
  quantity: number;
  lineTotal: number;
};

export function computeTotals(lines: BuiltLine[], deliveryFee: number, extraDiscount: number) {
  const subtotal = lines.reduce((s, l) => s + l.listPrice * l.quantity, 0);
  const itemDiscount = lines.reduce((s, l) => s + Math.max(0, l.listPrice - l.unitPrice) * l.quantity, 0);
  const goods = lines.reduce((s, l) => s + l.lineTotal, 0);
  const extra = Math.min(Math.max(0, extraDiscount), goods);
  const costTotal = lines.reduce((s, l) => s + l.unitCost * l.quantity, 0);
  return {
    subtotal,
    discountTotal: itemDiscount + extra,
    total: goods - extra + Math.max(0, deliveryFee),
    costTotal,
    goods,
  };
}

