import "server-only";
import type { DeliveryMethod, OrderSource, OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { bestPrice, availabilityOf, canPurchase, isDiscountLive, discountApplies, applyDiscount, computeTotals, type BuiltLine } from "./pricing";
import { getSettings, intSetting } from "./settings";

type Tx = Prisma.TransactionClient;

export class OrderError extends Error {
  constructor(
    public code: "EMPTY" | "STOCK" | "UNAVAILABLE" | "NOT_FOUND" | "LOCKED" | "PROMO" | "INVALID",
    message?: string,
    public detail?: unknown,
  ) {
    super(message ?? code);
  }
}

export type LineInput = {
  productId?: string | null;
  productName?: string; // required when productId is empty (legacy / deleted product line)
  quantity: number;
  unitPrice?: number; // admin price override
  unitCost?: number;
};

/** Find a live promo discount by code (case-insensitive). */
export async function findPromo(code: string | undefined | null, db: Tx | typeof prisma = prisma) {
  const c = (code || "").trim().toUpperCase();
  if (!c) return null;
  const d = await db.discount.findUnique({ where: { code: c } });
  return d && isDiscountLive(d) ? d : null;
}

/**
 * Build order lines with server-side prices. Customer-facing orders (enforce=true) reject unpublished /
 * unavailable products. Admin orders may override prices and are never blocked by stock.
 */
export async function buildLines(
  tx: Tx,
  items: LineInput[],
  opts: { enforce: boolean; promoCode?: string | null; allowOverride: boolean },
): Promise<{ lines: BuiltLine[]; promoApplied: boolean }> {
  const clean = items.filter((i) => Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 999);
  if (!clean.length) throw new OrderError("EMPTY");

  const ids = [...new Set(clean.map((i) => i.productId).filter((x): x is string => !!x))];
  const products = await tx.product.findMany({ where: { id: { in: ids } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const now = new Date();
  const autoDiscounts = (await tx.discount.findMany({ where: { code: null, isActive: true } })).filter((d) =>
    isDiscountLive(d, now),
  );
  const promo = await findPromo(opts.promoCode, tx);
  if (opts.promoCode && opts.promoCode.trim() && !promo) throw new OrderError("PROMO");
  let promoApplied = false;

  // Merge duplicate product lines.
  const merged = new Map<string, LineInput>();
  const loose: LineInput[] = [];
  for (const i of clean) {
    if (!i.productId) {
      loose.push(i);
      continue;
    }
    const prev = merged.get(i.productId);
    if (prev) prev.quantity += i.quantity;
    else merged.set(i.productId, { ...i });
  }

  const lines: BuiltLine[] = [];
  for (const i of merged.values()) {
    const p = byId.get(i.productId!);
    if (!p) throw new OrderError("NOT_FOUND", "Product not found", { productId: i.productId });
    if (opts.enforce && !canPurchase(availabilityOf(p))) {
      throw new OrderError("UNAVAILABLE", "Product unavailable", { productId: p.id, name: p.nameRu });
    }
    let { price } = bestPrice(p, autoDiscounts, now);
    if (promo && discountApplies(promo, p)) {
      const promoPrice = applyDiscount(p.price, promo);
      if (promoPrice < price) {
        price = promoPrice;
        promoApplied = true;
      }
    }
    if (opts.allowOverride && typeof i.unitPrice === "number" && i.unitPrice >= 0) price = Math.round(i.unitPrice);
    lines.push({
      productId: p.id,
      productName: p.nameRu || p.nameKk,
      listPrice: p.price,
      unitPrice: price,
      unitCost: opts.allowOverride && typeof i.unitCost === "number" && i.unitCost >= 0 ? Math.round(i.unitCost) : p.cost,
      quantity: i.quantity,
      lineTotal: price * i.quantity,
    });
  }
  if (loose.length) {
    if (!opts.allowOverride) throw new OrderError("INVALID");
    for (const i of loose) {
      if (!i.productName || typeof i.unitPrice !== "number") throw new OrderError("INVALID");
      const price = Math.max(0, Math.round(i.unitPrice));
      lines.push({
        productId: null,
        productName: i.productName,
        listPrice: price,
        unitPrice: price,
        unitCost: Math.max(0, Math.round(i.unitCost ?? 0)),
        quantity: i.quantity,
        lineTotal: price * i.quantity,
      });
    }
  }
  return { lines, promoApplied };
}

/** Apply stock movement. delta<0 deducts. For customer orders, AUTO products cannot go below zero. */
async function moveStock(tx: Tx, deltas: Map<string, number>, enforce: boolean) {
  for (const [productId, delta] of deltas) {
    if (delta === 0) continue;
    if (delta < 0 && enforce) {
      const p = await tx.product.findUnique({ where: { id: productId }, select: { availability: true } });
      if (p?.availability === "AUTO") {
        const res = await tx.product.updateMany({
          where: { id: productId, stock: { gte: -delta } },
          data: { stock: { increment: delta } },
        });
        if (res.count === 0) throw new OrderError("STOCK", "Insufficient stock", { productId });
        continue;
      }
    }
    await tx.product.updateMany({ where: { id: productId }, data: { stock: { increment: delta } } });
  }
}

function stockDeltas(oldLines: { productId: string | null; quantity: number }[], newLines: { productId: string | null; quantity: number }[]) {
  const m = new Map<string, number>();
  for (const l of oldLines) if (l.productId) m.set(l.productId, (m.get(l.productId) ?? 0) + l.quantity);
  for (const l of newLines) if (l.productId) m.set(l.productId, (m.get(l.productId) ?? 0) - l.quantity);
  return m;
}

export type CreateOrderInput = {
  customerId?: string | null;
  customer?: { name: string; phone: string; address?: string | null; marketingConsent?: boolean };
  items: LineInput[];
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string | null;
  customerNote?: string | null;
  internalNote?: string | null;
  paymentMethod?: string | null;
  promoCode?: string | null;
  source: OrderSource;
  telegramChatId?: string | null;
  deliveryFee?: number; // admin override; otherwise computed from settings
  extraDiscount?: number;
  status?: OrderStatus;
  actor: string;
  admin: boolean;
};

export async function createOrder(input: CreateOrderInput) {
  // Settings are read outside the transaction.
  const settings = await getSettings();
  return prisma.$transaction(async (tx) => {
    // Customer: link by id (admin) or by phone (public). Public flow never overwrites existing data
    // except recording a new marketing consent or filling an empty address.
    let customerId: string | null = null;
    let customerName = input.customer?.name ?? "";
    let customerPhone = input.customer?.phone ?? "";
    if (input.customerId) {
      const c = await tx.customer.findUnique({ where: { id: input.customerId } });
      if (!c) throw new OrderError("NOT_FOUND", "Customer not found");
      customerId = c.id;
      customerName = c.name;
      customerPhone = c.phone;
    } else if (input.customer) {
      const existing = await tx.customer.findUnique({ where: { phone: input.customer.phone } });
      if (existing) {
        customerId = existing.id;
        const data: Prisma.CustomerUpdateInput = {};
        if (input.customer.marketingConsent && !existing.marketingConsent) {
          data.marketingConsent = true;
          data.consentAt = new Date();
        }
        if (!existing.address && input.customer.address) data.address = input.customer.address;
        if (input.telegramChatId && !existing.telegramChatId) data.telegramChatId = input.telegramChatId;
        if (Object.keys(data).length) await tx.customer.update({ where: { id: existing.id }, data });
      } else {
        const created = await tx.customer.create({
          data: {
            name: input.customer.name,
            phone: input.customer.phone,
            address: input.customer.address || null,
            marketingConsent: !!input.customer.marketingConsent,
            consentAt: input.customer.marketingConsent ? new Date() : null,
            telegramChatId: input.telegramChatId || null,
          },
        });
        customerId = created.id;
      }
    } else {
      throw new OrderError("INVALID", "Customer required");
    }

    const { lines } = await buildLines(tx, input.items, {
      enforce: !input.admin,
      promoCode: input.promoCode,
      allowOverride: input.admin,
    });
    const goods = lines.reduce((s, l) => s + l.lineTotal, 0);
    let deliveryFee: number;
    if (input.admin && typeof input.deliveryFee === "number") deliveryFee = Math.max(0, Math.round(input.deliveryFee));
    else if (input.deliveryMethod === "PICKUP") deliveryFee = 0;
    else {
      const fee = intSetting(settings.deliveryFee);
      const freeFrom = intSetting(settings.freeDeliveryFrom);
      deliveryFee = freeFrom > 0 && goods >= freeFrom ? 0 : fee;
    }
    const totals = computeTotals(lines, deliveryFee, input.admin ? input.extraDiscount ?? 0 : 0);
    const status = input.status ?? "NEW";

    if (status !== "CANCELLED") await moveStock(tx, stockDeltas([], lines), !input.admin);

    const order = await tx.order.create({
      data: {
        customerId,
        customerName,
        customerPhone,
        status,
        source: input.source,
        deliveryMethod: input.deliveryMethod,
        deliveryAddress: input.deliveryMethod === "DELIVERY" ? input.deliveryAddress || null : null,
        deliveryFee,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        extraDiscount: input.admin ? Math.min(Math.max(0, input.extraDiscount ?? 0), totals.goods) : 0,
        total: totals.total,
        costTotal: totals.costTotal,
        discountCode: input.promoCode?.trim().toUpperCase() || null,
        customerNote: input.customerNote || null,
        internalNote: input.internalNote || null,
        paymentMethod: input.paymentMethod || null,
        telegramChatId: input.telegramChatId || null,
        deliveredAt: status === "DELIVERED" ? new Date() : null,
        items: { create: lines },
        events: { create: { status, message: "created", actor: input.actor } },
      },
      include: { items: true },
    });
    return order;
  });
}

const LOCKED: OrderStatus[] = ["DELIVERED", "CANCELLED"];

export async function updateOrderItems(
  orderId: string,
  items: LineInput[],
  opts: { deliveryFee: number; extraDiscount: number; actor: string },
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new OrderError("NOT_FOUND");
    if (LOCKED.includes(order.status)) throw new OrderError("LOCKED");
    const { lines } = await buildLines(tx, items, { enforce: false, allowOverride: true });
    await moveStock(tx, stockDeltas(order.items, lines), false);
    const totals = computeTotals(lines, opts.deliveryFee, opts.extraDiscount);
    await tx.orderItem.deleteMany({ where: { orderId } });
    return tx.order.update({
      where: { id: orderId },
      data: {
        items: { create: lines },
        deliveryFee: Math.max(0, Math.round(opts.deliveryFee)),
        extraDiscount: Math.min(Math.max(0, Math.round(opts.extraDiscount)), totals.goods),
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        total: totals.total,
        costTotal: totals.costTotal,
        events: { create: { message: "items_updated", actor: opts.actor } },
      },
    });
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, actor: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new OrderError("NOT_FOUND");
    if (order.status === status) return order;
    // Cancelling returns goods to stock; un-cancelling takes them again.
    if (status === "CANCELLED") await moveStock(tx, stockDeltas(order.items, []), false);
    else if (order.status === "CANCELLED") await moveStock(tx, stockDeltas([], order.items), false);
    return tx.order.update({
      where: { id: orderId },
      data: {
        status,
        deliveredAt: status === "DELIVERED" ? order.deliveredAt ?? new Date() : null,
        events: { create: { status, message: "status_changed", actor } },
      },
    });
  });
}

export async function updateOrderPayment(
  orderId: string,
  data: { paymentStatus: PaymentStatus; amountPaid?: number; paymentMethod?: string | null },
  actor: string,
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new OrderError("NOT_FOUND");
  let amountPaid = Math.max(0, Math.round(data.amountPaid ?? order.amountPaid));
  if (data.paymentStatus === "PAID") amountPaid = order.total;
  if (data.paymentStatus === "UNPAID" || data.paymentStatus === "REFUNDED") amountPaid = 0;
  if (data.paymentStatus === "PARTIAL") amountPaid = Math.min(amountPaid, order.total);
  return prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: data.paymentStatus,
      amountPaid,
      paymentMethod: data.paymentMethod ?? order.paymentMethod,
      paidAt: amountPaid > 0 ? order.paidAt ?? new Date() : null,
      events: { create: { message: `payment:${data.paymentStatus}:${amountPaid}`, actor } },
    },
  });
}
