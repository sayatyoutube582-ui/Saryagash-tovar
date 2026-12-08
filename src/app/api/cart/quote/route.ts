import { z } from "zod";
import { quoteCart } from "@/lib/catalog";
import { getLang } from "@/lib/i18n/server";
import { json, sameOrigin, ipOf } from "@/lib/http";
import { rateLimit } from "@/lib/ratelimit";

const schema = z.object({
  items: z.array(z.object({ productId: z.string().max(40), quantity: z.number().int().min(1).max(999) })).max(100),
  promo: z.string().max(40).optional(),
  method: z.enum(["PICKUP", "DELIVERY"]).optional(),
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  if (!rateLimit(`quote:${ipOf(req)}`, 120, 60 * 1000)) return json({ error: "rate" }, 429);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  const lang = await getLang();
  const q = await quoteCart(parsed.data.items, { lang, promoCode: parsed.data.promo, method: parsed.data.method });
  return json(q);
}
