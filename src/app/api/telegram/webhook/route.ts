import { timingSafeEqual } from "node:crypto";
import { handleUpdate, type TgUpdate } from "@/lib/telegram-bot";

function secretOk(req: Request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  const got = req.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!expected || !process.env.TELEGRAM_BOT_TOKEN) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!secretOk(req)) return new Response("Forbidden", { status: 403 });
  const update = (await req.json().catch(() => null)) as TgUpdate | null;
  if (!update) return new Response("Bad request", { status: 400 });
  try {
    await handleUpdate(update);
  } catch (e) {
    // Always answer 200 so Telegram doesn't retry a poison update forever.
    console.error("[telegram] update failed", e);
  }
  return new Response("ok");
}
