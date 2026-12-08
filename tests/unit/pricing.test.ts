import { describe, it, expect } from "vitest";
import type { Discount } from "@prisma/client";
import { applyDiscount, bestPrice, computeTotals, availabilityOf, isDiscountLive, maxQty } from "@/lib/pricing";

const d = (o: Partial<Discount>): Discount => ({
  id: "d", name: "x", code: null, type: "PERCENT", value: 10, productId: null, categoryId: null,
  startsAt: null, endsAt: null, isActive: true, createdAt: new Date(), updatedAt: new Date(), ...o,
});
const p = { id: "p1", price: 10000, categoryId: "c1" };

describe("discounts", () => {
  it("applies percent and fixed, never below zero", () => {
    expect(applyDiscount(10000, { type: "PERCENT", value: 15 })).toBe(8500);
    expect(applyDiscount(10000, { type: "FIXED", value: 1500 })).toBe(8500);
    expect(applyDiscount(1000, { type: "FIXED", value: 5000 })).toBe(0);
    expect(applyDiscount(1000, { type: "PERCENT", value: 500 })).toBe(0);
  });
  it("picks the best applicable discount and respects scope and dates", () => {
    const now = new Date("2026-06-01T00:00:00Z");
    const ds = [
      d({ id: "a", value: 10 }),
      d({ id: "b", value: 30, categoryId: "other" }),
      d({ id: "c", value: 20, productId: "p1" }),
      d({ id: "e", value: 50, endsAt: new Date("2026-05-01") }),
      d({ id: "f", value: 60, isActive: false }),
    ];
    const r = bestPrice(p, ds, now);
    expect(r.price).toBe(8000);
    expect(r.discount?.id).toBe("c");
    expect(isDiscountLive(ds[3], now)).toBe(false);
  });
});

describe("order totals", () => {
  const lines = [
    { productId: "a", productName: "A", listPrice: 5000, unitPrice: 4000, unitCost: 2500, quantity: 2, lineTotal: 8000 },
    { productId: "b", productName: "B", listPrice: 3000, unitPrice: 3000, unitCost: 1000, quantity: 1, lineTotal: 3000 },
  ];
  it("computes subtotal, discounts, delivery and COGS", () => {
    const t = computeTotals(lines, 700, 500);
    expect(t.subtotal).toBe(13000);
    expect(t.discountTotal).toBe(2000 + 500);
    expect(t.total).toBe(11000 - 500 + 700);
    expect(t.costTotal).toBe(6000);
  });
  it("caps extra discount at goods value", () => {
    expect(computeTotals(lines, 0, 999999).total).toBe(0);
  });
});

describe("availability", () => {
  const base = { availability: "AUTO" as const, stock: 10, lowStockThreshold: 3, isActive: true };
  it("derives state from stock", () => {
    expect(availabilityOf(base)).toBe("in");
    expect(availabilityOf({ ...base, stock: 2 })).toBe("low");
    expect(availabilityOf({ ...base, stock: 0 })).toBe("out");
    expect(availabilityOf({ ...base, availability: "ON_REQUEST", stock: 0 })).toBe("request");
    expect(availabilityOf({ ...base, isActive: false })).toBe("unavailable");
    expect(maxQty({ availability: "AUTO", stock: 4 })).toBe(4);
    expect(maxQty({ availability: "ON_REQUEST", stock: 0 })).toBe(99);
  });
});
