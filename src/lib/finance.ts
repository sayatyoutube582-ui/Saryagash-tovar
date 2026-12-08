import "server-only";
import { prisma } from "./db";

/**
 * Accounting rules used throughout the app:
 *  - Revenue is recognised when an order is DELIVERED (deliveredAt), at the order total
 *    (goods after discounts + delivery fee charged to the customer).
 *  - COGS = purchase cost snapshot of the items sold in those orders.
 *  - Gross profit = Revenue − COGS.
 *  - Operating expenses = DELIVERY + ADVERTISING + OTHER expense records.
 *  - Net profit = Gross profit − Operating expenses.
 *  - PRODUCT_PURCHASE expenses are inventory purchases (cash). They are reported in cash flow only,
 *    because their cost already reaches the P&L through COGS when goods are sold.
 *  - Cash in = payments received (amountPaid, dated by paidAt).
 */

// Kazakhstan uses UTC+5 nationwide. Override with APP_TZ_OFFSET_MINUTES if needed.
export const TZ_OFFSET_MIN = Number(process.env.APP_TZ_OFFSET_MINUTES ?? 300);

/** "YYYY-MM-DD" in business-local time -> UTC Date at local midnight. */
export function localDayStart(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]) - TZ_OFFSET_MIN * 60000);
}

export function toLocalYmd(d: Date): string {
  const l = new Date(d.getTime() + TZ_OFFSET_MIN * 60000);
  return l.toISOString().slice(0, 10);
}

export type Granularity = "day" | "week" | "month";

export function bucketKey(d: Date, g: Granularity): string {
  const l = new Date(d.getTime() + TZ_OFFSET_MIN * 60000);
  if (g === "day") return l.toISOString().slice(0, 10);
  if (g === "month") return l.toISOString().slice(0, 7);
  // ISO week starting Monday: key = date of that Monday
  const dow = (l.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() - dow));
  return monday.toISOString().slice(0, 10);
}

/** Start of current local day/week/month as UTC Date. */
export function periodStart(g: Granularity, now = new Date()): Date {
  const key = bucketKey(now, g);
  return localDayStart(g === "month" ? key + "-01" : key)!;
}

export type FinanceSummary = {
  revenue: number;
  cogs: number;
  grossProfit: number;
  deliveryExp: number;
  advertisingExp: number;
  otherExp: number;
  opex: number;
  netProfit: number;
  purchases: number;
  cashIn: number;
  cashOut: number;
  cashFlow: number;
  orders: number;
};

export type FinanceRow = FinanceSummary & { key: string };

function empty(): FinanceSummary {
  return {
    revenue: 0, cogs: 0, grossProfit: 0, deliveryExp: 0, advertisingExp: 0, otherExp: 0,
    opex: 0, netProfit: 0, purchases: 0, cashIn: 0, cashOut: 0, cashFlow: 0, orders: 0,
  };
}

function finalize(s: FinanceSummary) {
  s.grossProfit = s.revenue - s.cogs;
  s.opex = s.deliveryExp + s.advertisingExp + s.otherExp;
  s.netProfit = s.grossProfit - s.opex;
  s.cashOut = s.opex + s.purchases;
  s.cashFlow = s.cashIn - s.cashOut;
  return s;
}

export async function financeReport(from: Date, to: Date, g: Granularity = "day") {
  const [delivered, paid, expenses] = await Promise.all([
    prisma.order.findMany({
      where: { status: "DELIVERED", deliveredAt: { gte: from, lt: to } },
      select: { total: true, costTotal: true, deliveredAt: true },
    }),
    prisma.order.findMany({
      where: { paidAt: { gte: from, lt: to }, amountPaid: { gt: 0 } },
      select: { amountPaid: true, paidAt: true },
    }),
    prisma.expense.findMany({
      where: { date: { gte: from, lt: to } },
      select: { amount: true, category: true, date: true },
    }),
  ]);

  const total = empty();
  const buckets = new Map<string, FinanceSummary>();
  const b = (d: Date) => {
    const k = bucketKey(d, g);
    let v = buckets.get(k);
    if (!v) buckets.set(k, (v = empty()));
    return v;
  };

  for (const o of delivered) {
    for (const s of [total, b(o.deliveredAt!)]) {
      s.revenue += o.total;
      s.cogs += o.costTotal;
      s.orders += 1;
    }
  }
  for (const o of paid) for (const s of [total, b(o.paidAt!)]) s.cashIn += o.amountPaid;
  for (const e of expenses) {
    for (const s of [total, b(e.date)]) {
      if (e.category === "DELIVERY") s.deliveryExp += e.amount;
      else if (e.category === "ADVERTISING") s.advertisingExp += e.amount;
      else if (e.category === "OTHER") s.otherExp += e.amount;
      else s.purchases += e.amount;
    }
  }

  // Fill empty buckets so charts/tables are continuous.
  const rows: FinanceRow[] = [];
  const seen = new Set<string>();
  const step = (d: Date) =>
    g === "day" ? new Date(d.getTime() + 86400000) : g === "week" ? new Date(d.getTime() + 7 * 86400000) : null;
  let cursor = from;
  let guard = 0;
  while (cursor < to && guard++ < 1000) {
    const k = bucketKey(cursor, g);
    if (!seen.has(k)) {
      seen.add(k);
      rows.push({ key: k, ...finalize(buckets.get(k) ?? empty()) });
    }
    const nx = step(cursor);
    if (nx) cursor = nx;
    else {
      const l = new Date(cursor.getTime() + TZ_OFFSET_MIN * 60000);
      cursor = new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth() + 1, 1) - TZ_OFFSET_MIN * 60000);
    }
  }
  return { summary: finalize(total), rows };
}
