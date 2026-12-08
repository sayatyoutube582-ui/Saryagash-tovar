import { getAdminForApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toCsv, PRODUCT_CSV_COLUMNS } from "@/lib/csv";
import { financeReport, toLocalYmd } from "@/lib/finance";
import { parsePeriod } from "@/lib/period";

export async function GET(req: Request) {
  const admin = await getAdminForApi();
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const p = parsePeriod({ from: url.searchParams.get("from"), to: url.searchParams.get("to"), g: url.searchParams.get("g") });
  let csv: string;
  let name: string;

  if (type === "orders") {
    const hasRange = url.searchParams.has("from");
    const orders = await prisma.order.findMany({
      where: hasRange ? { createdAt: { gte: p.from, lt: p.to } } : {},
      orderBy: { createdAt: "asc" },
      include: { items: true },
    });
    csv = toCsv(
      ["number", "created", "status", "payment_status", "amount_paid", "source", "customer", "phone", "delivery_method", "address", "subtotal", "discount", "delivery_fee", "total", "cost_of_goods", "gross_profit", "delivered_at", "items"],
      orders.map((o) => [
        o.number, toLocalYmd(o.createdAt), o.status, o.paymentStatus, o.amountPaid, o.source, o.customerName, o.customerPhone, o.deliveryMethod, o.deliveryAddress,
        o.subtotal, o.discountTotal, o.deliveryFee, o.total, o.costTotal, o.total - o.deliveryFee - o.costTotal, o.deliveredAt ? toLocalYmd(o.deliveredAt) : "",
        o.items.map((i) => `${i.productName} x${i.quantity}`).join("; "),
      ]),
    );
    name = hasRange ? `orders_${p.fromYmd}_${p.toYmd}.csv` : "orders_all.csv";
  } else if (type === "expenses") {
    const items = await prisma.expense.findMany({ where: { date: { gte: p.from, lt: p.to } }, orderBy: { date: "asc" } });
    csv = toCsv(["date", "category", "amount", "description"], items.map((e) => [toLocalYmd(e.date), e.category, e.amount, e.description]));
    name = `expenses_${p.fromYmd}_${p.toYmd}.csv`;
  } else if (type === "report") {
    const { summary, rows } = await financeReport(p.from, p.to, p.g);
    const cols = ["revenue", "cogs", "grossProfit", "deliveryExp", "advertisingExp", "otherExp", "opex", "netProfit", "purchases", "cashIn", "cashOut", "cashFlow", "orders"] as const;
    csv = toCsv(["period", ...cols], [...rows.map((r) => [r.key, ...cols.map((c) => r[c])]), ["TOTAL", ...cols.map((c) => summary[c])]]);
    name = `report_${p.g}_${p.fromYmd}_${p.toYmd}.csv`;
  } else if (type === "products") {
    const products = await prisma.product.findMany({ include: { category: true }, orderBy: { nameRu: "asc" } });
    csv = toCsv([...PRODUCT_CSV_COLUMNS], products.map((x) => [
      x.sku, x.slug, x.nameKk, x.nameRu, x.shortKk, x.shortRu, x.descriptionKk, x.descriptionRu, x.volume,
      x.price, x.cost, x.stock, x.lowStockThreshold, x.category?.slug, x.featured ? 1 : 0, x.isActive ? 1 : 0, x.availability,
    ]));
    name = "products.csv";
  } else {
    return new Response("Unknown type", { status: 400 });
  }
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}
