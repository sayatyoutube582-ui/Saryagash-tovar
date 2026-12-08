"use server";
import { requireAdmin } from "@/lib/auth";
import { tgCall, sendMessage, adminChatIds, telegramConfigured } from "@/lib/telegram";
import { BOT_COMMANDS } from "@/lib/telegram-bot";
import type { ActionState } from "@/lib/action";

export async function setupWebhook(): Promise<ActionState> {
  await requireAdmin();
  if (!telegramConfigured()) return { error: "TELEGRAM_BOT_TOKEN is not set" };
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  if (!secret) return { error: "TELEGRAM_WEBHOOK_SECRET is not set" };
  if (!site.startsWith("https://")) return { error: "NEXT_PUBLIC_SITE_URL must be a public https:// URL" };
  const r = await tgCall("setWebhook", { url: `${site}/api/telegram/webhook`, secret_token: secret, allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
  if (!r.ok) return { error: `setWebhook: ${r.reason}` };
  await tgCall("setMyCommands", { commands: BOT_COMMANDS });
  return { ok: true, message: "Webhook set ✓" };
}

export async function sendTest(): Promise<ActionState> {
  await requireAdmin();
  const ids = adminChatIds();
  if (!telegramConfigured() || !ids.length) return { error: "TELEGRAM_BOT_TOKEN / TELEGRAM_ADMIN_CHAT_IDS not set" };
  const results = await Promise.all(ids.map((id) => sendMessage(id, "✅ SAYAT ERSAG BUSINESS: test notification")));
  const failed = results.filter((r) => !r.ok);
  return failed.length ? { error: failed.map((f) => f.reason).join("; ") } : { ok: true, message: `Sent to ${ids.length} chat(s)` };
}
