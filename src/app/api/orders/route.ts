import { createOrder, OrderError } from "@/lib/orders";
import { publicOrderSchema } from "@/lib/validation";
import { json, sameOrigin, ipOf } from "@/lib/http";
import { rateLimit } from "@/lib/ratelimit";
import { notifyAdminsNewOrder } from "@/lib/telegram";
import { after } from "next/server";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  const ip = ipOf(req);
  if (!rateLimit(`order:${ip}`, 8, 10 * 60 * 1000)) return json({ error: "rate" }, 429);

  const parsed = publicOrderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "form")))];
    return json({ error: "validation", fields }, 400);
  }
  const d = parsed.data;
  try {
    const order = await createOrder({
      customer: { name: d.name, phone: d.phone, address: d.address, marketingConsent: d.consent },
      items: d.items,
      deliveryMethod: d.method,
      deliveryAddress: d.address,
      customerNote: d.note,
      promoCode: d.promo,
      source: d.viaWhatsApp ? "WHATSAPP" : "WEBSITE",
      actor: "customer",
      admin: false,
    });
    after(() => notifyAdminsNewOrder(order));
    return json({ token: order.publicToken, number: order.number });
  } catch (e) {
    if (e instanceof OrderError) return json({ error: e.code.toLowerCase(), detail: e.detail }, 409);
    console.error("[orders] create failed", e);
    return json({ error: "server" }, 500);
  }
}
