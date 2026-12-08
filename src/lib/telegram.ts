import "server-only";
import { prisma } from "./db";
import type { Order, OrderItem } from "@prisma/client";
import { formatKZT } from "./format";
import { getDict, type Lang } from "./i18n/dict";

/**
 * Telegram Bot API wrapper. All functions are no-ops (returning { ok: false, reason: "not_configured" })
 * when TELEGRAM_BOT_TOKEN is not set, and they never throw — a Telegram outage must not break orders.
 */

export function telegramConfigured() {
  return !!process.env.TELEGRAM_BOT_TOKEN;
}

export function adminChatIds(): string[] {
  return (process.env.TELEGRAM_ADMIN_CHAT_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isAdminChat(chatId: string | number) {
  return adminChatIds().includes(String(chatId));
}

export type TgResult = { ok: boolean; reason?: string; result?: unknown };

export async function tgCall(method: string, body: Record<string, unknown>): Promise<TgResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, reason: "not_configured" };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { ok: boolean; description?: string; result?: unknown };
    if (!json.ok) {
      console.error(`[telegram] ${method} failed:`, json.description);
      return { ok: false, reason: json.description };
    }
    return { ok: true, result: json.result };
  } catch (e) {
    console.error(`[telegram] ${method} error:`, e);
    return { ok: false, reason: "network_error" };
  }
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendMessage(chatId: string | number, text: string, extra: Record<string, unknown> = {}) {
  return tgCall("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
}

export async function notifyAdminsNewOrder(order: Order & { items: OrderItem[] }) {
  const ids = adminChatIds();
  if (!telegramConfigured() || !ids.length) return { ok: false, reason: "not_configured" };
  const t = getDict("ru");
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const lines = order.items.map((i) => `• ${escapeHtml(i.productName)} × ${i.quantity} = ${formatKZT(i.lineTotal)}`);
  // Stock after this order was reserved: warn about items at or below their low-stock threshold.
  const productIds = [...new Set(order.items.map((i) => i.productId).filter((x): x is string => !!x))];
  const low = productIds.length
    ? (await prisma.product.findMany({ where: { id: { in: productIds } }, select: { nameRu: true, nameKk: true, stock: true, lowStockThreshold: true, availability: true } }))
        .filter((p) => p.availability === "AUTO" && p.stock <= p.lowStockThreshold)
    : [];
  const lowLines = low.map((p) => `⚠️ Мало на складе: ${escapeHtml(p.nameRu || p.nameKk)} — ${p.stock} шт.`);
  const text = [
    `🛒 <b>Новый заказ №${order.number}</b> (${t.source[order.source]})`,
    `👤 ${escapeHtml(order.customerName)}, ${escapeHtml(order.customerPhone)}`,
    `🚚 ${t.deliveryMethod[order.deliveryMethod]}${order.deliveryAddress ? ": " + escapeHtml(order.deliveryAddress) : ""}`,
    ...lines,
    `💰 <b>Итого: ${formatKZT(order.total)}</b>`,
    order.customerNote ? `📝 ${escapeHtml(order.customerNote)}` : "",
    ...lowLines,
    site ? `${site}/admin/orders/${order.id}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const results = await Promise.all(ids.map((id) => sendMessage(id, text)));
  return { ok: results.some((r) => r.ok) };
}

export async function notifyCustomerStatus(order: Pick<Order, "number" | "status" | "telegramChatId" | "total">, lang: Lang = "kk") {
  if (!order.telegramChatId) return { ok: false, reason: "no_chat" };
  const t = getDict(lang);
  const text =
    lang === "kk"
      ? `📦 №${order.number} тапсырыс мәртебесі: <b>${t.status[order.status]}</b>\nСомасы: ${formatKZT(order.total)}`
      : `📦 Статус заказа №${order.number}: <b>${t.status[order.status]}</b>\nСумма: ${formatKZT(order.total)}`;
  return sendMessage(order.telegramChatId, text);
}
