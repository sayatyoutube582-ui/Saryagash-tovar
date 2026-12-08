import "server-only";
import { Prisma, type OrderStatus } from "@prisma/client";
import { prisma } from "./db";
import { tgCall, sendMessage, escapeHtml, isAdminChat, notifyAdminsNewOrder, notifyCustomerStatus, adminChatIds } from "./telegram";
import { availabilityOf, bestPrice, canPurchase, maxQty } from "./pricing";
import { liveAutoDiscounts } from "./catalog";
import { createOrder, updateOrderStatus, OrderError } from "./orders";
import { financeReport, periodStart } from "./finance";
import { normalizePhone } from "./phone";
import { formatKZT } from "./format";
import { getSettings, intSetting } from "./settings";
import { getDict, type Lang } from "./i18n/dict";

type TgUser = { id: number; username?: string; first_name?: string; language_code?: string };
type TgMessage = { message_id: number; chat: { id: number; type: string }; from?: TgUser; text?: string; contact?: { phone_number: string; first_name?: string }; photo?: { file_id: string }[]; document?: { file_id: string; mime_type?: string } };
type TgCallback = { id: string; from: TgUser; message?: TgMessage; data?: string };
export type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: TgCallback };

type OrderState = { step: "qty" | "phone" | "name" | "method" | "address" | "confirm" | "pay" | "receipt"; productId: string; qty?: number; phone?: string; name?: string; method?: "PICKUP" | "DELIVERY"; address?: string; amount?: number };

const site = () => process.env.NEXT_PUBLIC_SITE_URL || "";

const T = {
  kk: {
    welcome: "Сәлеметсіз бе! 🌿 SAYAT ERSAG BUSINESS — Сарыағаштағы тәуелсіз Ersağ дистрибьюторы.\n\nТөмендегі мәзірді пайдаланыңыз:",
    catalog: "📦 Каталог", search: "🔎 Іздеу", lang: "🌐 Тіл",
    chooseCat: "Санатты таңдаңыз:", noProducts: "Тауарлар табылмады.", searchPrompt: "Тауар атауын жазыңыз:",
    order: "🛒 Тапсырыс беру", site: "🌐 Сайтта ашу", qty: "Қанша дана керек? Санды жазыңыз (1–", phone: "Телефон нөміріңізді жіберіңіз (батырманы басыңыз немесе жазыңыз):",
    sharePhone: "📱 Нөмірді жіберу", name: "Атыңызды жазыңыз:", method: "Алу тәсілін таңдаңыз:", pickup: "🏪 Өзім алып кетемін", delivery: "🚚 Жеткізу",
    address: "Жеткізу мекенжайын жазыңыз:", confirm: "Тапсырысты растайсыз ба?", yes: "✅ Растау", no: "❌ Болдырмау",
    done: "Рахмет! Тапсырысыңыз қабылданды. Нөмірі: №", cancelled: "Болдырылмады.", badQty: "Санды дұрыс жазыңыз.", badPhone: "Телефон нөмірі дұрыс емес. Мысалы: +7 701 123 45 67",
    unavailable: "Кешіріңіз, бұл тауар қазір қолжетімсіз.", stock: "Кешіріңіз, қоймада жеткілікті тауар жоқ.", help: "Командалар:\n/catalog — каталог\n/search — іздеу\n/cancel — болдырмау\n/lang — тіл",
    total: "Барлығы", deliveryNote: "Жеткізу құны менеджермен нақтыланады.",
    payHow: "Қалай төлейсіз?", payKaspi: "💳 Kaspi аударым", payCash: "💵 Алған кезде төлеймін",
    kaspiInfo: (amount: string, phone: string, name: string) =>
      `💳 <b>Kaspi арқылы төлеу</b>\n\nСомасы: <b>${amount}</b>\nKaspi нөмірі: <code>${phone}</code>${name ? "\nАлушы: " + name : ""}\n\nАударым жасаған соң <b>чектің скриншотын немесе PDF файлын</b> осы чатқа жіберіңіз. Чек келгенде тапсырыс тіркеледі.`,
    needReceipt: "Чектің суретін (скриншот) немесе PDF файлын жіберіңіз. Болдырмау үшін: /cancel",
    kaspiDone: "Рахмет! Чек қабылданды, тапсырыс тіркелді. Нөмірі: №", kaspiCheck: "Төлемді тексеріп, жақын арада хабарласамыз.",
  },
  ru: {
    welcome: "Здравствуйте! 🌿 SAYAT ERSAG BUSINESS — независимый дистрибьютор Ersağ в Сарыагаше.\n\nВоспользуйтесь меню ниже:",
    catalog: "📦 Каталог", search: "🔎 Поиск", lang: "🌐 Язык",
    chooseCat: "Выберите категорию:", noProducts: "Товары не найдены.", searchPrompt: "Напишите название товара:",
    order: "🛒 Заказать", site: "🌐 Открыть на сайте", qty: "Сколько штук нужно? Напишите число (1–", phone: "Отправьте номер телефона (кнопкой или текстом):",
    sharePhone: "📱 Отправить номер", name: "Напишите ваше имя:", method: "Выберите способ получения:", pickup: "🏪 Самовывоз", delivery: "🚚 Доставка",
    address: "Напишите адрес доставки:", confirm: "Подтверждаете заказ?", yes: "✅ Подтвердить", no: "❌ Отменить",
    done: "Спасибо! Ваш заказ принят. Номер: №", cancelled: "Отменено.", badQty: "Введите корректное число.", badPhone: "Неверный номер. Например: +7 701 123 45 67",
    unavailable: "Извините, этот товар сейчас недоступен.", stock: "Извините, на складе недостаточно товара.", help: "Команды:\n/catalog — каталог\n/search — поиск\n/cancel — отмена\n/lang — язык",
    total: "Итого", deliveryNote: "Стоимость доставки уточнит менеджер.",
    payHow: "Как будете оплачивать?", payKaspi: "💳 Перевод Kaspi", payCash: "💵 Оплачу при получении",
    kaspiInfo: (amount: string, phone: string, name: string) =>
      `💳 <b>Оплата через Kaspi</b>\n\nСумма: <b>${amount}</b>\nНомер Kaspi: <code>${phone}</code>${name ? "\nПолучатель: " + name : ""}\n\nПосле перевода отправьте в этот чат <b>скриншот чека или PDF</b>. Заказ будет оформлен, когда придёт чек.`,
    needReceipt: "Отправьте фото (скриншот) чека или PDF. Для отмены: /cancel",
    kaspiDone: "Спасибо! Чек получен, заказ оформлен. Номер: №", kaspiCheck: "Мы проверим оплату и скоро свяжемся с вами.",
  },
};

async function chatOf(chatId: string, from?: TgUser) {
  const existing = await prisma.telegramChat.findUnique({ where: { chatId } });
  if (existing) return existing;
  return prisma.telegramChat.create({ data: { chatId, username: from?.username ?? null, lang: from?.language_code === "ru" ? "ru" : "kk" } });
}
const setState = (chatId: string, state: OrderState) =>
  prisma.telegramChat.update({ where: { chatId }, data: { state: state as unknown as Prisma.InputJsonValue } });

const clearState = (chatId: string) => prisma.telegramChat.update({ where: { chatId }, data: { state: Prisma.DbNull } });

function mainMenu(lang: Lang) {
  const s = T[lang];
  return { keyboard: [[{ text: s.catalog }, { text: s.search }], [{ text: s.lang }]], resize_keyboard: true };
}

async function showCategories(chatId: string, lang: Lang) {
  const cats = await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const rows = cats.map((c) => [{ text: lang === "kk" ? c.nameKk : c.nameRu, callback_data: `cat:${c.id}` }]);
  rows.push([{ text: lang === "kk" ? "Барлық тауарлар" : "Все товары", callback_data: "cat:all" }]);
  await sendMessage(chatId, T[lang].chooseCat, { reply_markup: { inline_keyboard: rows } });
}

async function listProducts(chatId: string, lang: Lang, where: Prisma.ProductWhereInput) {
  const [products, discounts] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true, ...where }, orderBy: [{ featured: "desc" }, { nameRu: "asc" }], take: 20 }),
    liveAutoDiscounts(),
  ]);
  if (!products.length) return sendMessage(chatId, T[lang].noProducts);
  const rows = products.map((p) => [{ text: `${lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk} — ${formatKZT(bestPrice(p, discounts).price)}`.slice(0, 64), callback_data: `p:${p.id}` }]);
  return sendMessage(chatId, "👇", { reply_markup: { inline_keyboard: rows } });
}

async function showProduct(chatId: string, lang: Lang, id: string) {
  const [p, discounts] = await Promise.all([prisma.product.findFirst({ where: { id, isActive: true }, include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } }), liveAutoDiscounts()]);
  if (!p) return sendMessage(chatId, T[lang].noProducts);
  const t = getDict(lang);
  const { price } = bestPrice(p, discounts);
  const a = availabilityOf(p);
  const avail = { in: t.product.inStock, low: t.product.lowStock, out: t.product.outOfStock, request: t.product.onRequest, unavailable: t.product.unavailable }[a];
  const name = lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk;
  const short = lang === "kk" ? p.shortKk || p.shortRu : p.shortRu || p.shortKk;
  const text = [
    `<b>${escapeHtml(name)}</b>`,
    short ? escapeHtml(short) : "",
    p.volume ? `📦 ${escapeHtml(p.volume)}` : "",
    `💰 <b>${formatKZT(price)}</b>${price < p.price ? ` <s>${formatKZT(p.price)}</s>` : ""}`,
    `• ${avail}`,
  ].filter(Boolean).join("\n");
  const buttons: { text: string; callback_data?: string; url?: string }[][] = [];
  if (canPurchase(a)) buttons.push([{ text: T[lang].order, callback_data: `o:${p.id}` }]);
  if (site().startsWith("https://")) buttons.push([{ text: T[lang].site, url: `${site()}/product/${p.slug}` }]);
  const markup = { reply_markup: { inline_keyboard: buttons } };
  if (p.images[0] && site().startsWith("https://")) {
    const r = await tgCall("sendPhoto", { chat_id: chatId, photo: `${site()}/api/images/${p.images[0].imageId}`, caption: text, parse_mode: "HTML", ...markup });
    if (r.ok) return r;
  }
  return sendMessage(chatId, text, markup);
}

async function startOrder(chatId: string, lang: Lang, productId: string) {
  const p = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
  if (!p || !canPurchase(availabilityOf(p))) return sendMessage(chatId, T[lang].unavailable);
  await setState(chatId, { step: "qty", productId });
  return sendMessage(chatId, `${T[lang].qty}${Math.min(99, maxQty(p))}):`, { reply_markup: { remove_keyboard: true } });
}

async function orderStep(chatId: string, lang: Lang, st: OrderState, msg: TgMessage) {
  const s = T[lang];
  const text = (msg.text || "").trim();
  if (st.step === "qty") {
    const p = await prisma.product.findUnique({ where: { id: st.productId } });
    const q = parseInt(text, 10);
    if (!p || !Number.isInteger(q) || q < 1 || q > Math.min(99, maxQty(p))) return sendMessage(chatId, s.badQty);
    const customer = await prisma.customer.findFirst({ where: { telegramChatId: chatId } });
    if (customer) {
      await setState(chatId, { ...st, qty: q, phone: customer.phone, name: customer.name, step: "method" });
      return askMethod(chatId, lang);
    }
    await setState(chatId, { ...st, qty: q, step: "phone" });
    return sendMessage(chatId, s.phone, { reply_markup: { keyboard: [[{ text: s.sharePhone, request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
  }
  if (st.step === "phone") {
    const phone = normalizePhone(msg.contact?.phone_number || text);
    if (!phone) return sendMessage(chatId, s.badPhone);
    await setState(chatId, { ...st, phone, step: "name" });
    return sendMessage(chatId, s.name, { reply_markup: { remove_keyboard: true } });
  }
  if (st.step === "name") {
    if (text.length < 2 || text.length > 100) return sendMessage(chatId, s.name);
    await setState(chatId, { ...st, name: text, step: "method" });
    return askMethod(chatId, lang);
  }
  if (st.step === "address") {
    if (text.length < 3 || text.length > 300) return sendMessage(chatId, s.address);
    const next = { ...st, address: text, step: "confirm" as const };
    await setState(chatId, next);
    return askConfirm(chatId, lang, next);
  }
  if (st.step === "receipt") {
    const fileId = msg.photo?.length ? msg.photo[msg.photo.length - 1].file_id : msg.document && /^(image\/|application\/pdf)/.test(msg.document.mime_type || "") ? msg.document.file_id : null;
    if (!fileId) return sendMessage(chatId, s.needReceipt);
    return finishOrder(chatId, lang, st, { paymentMethod: "KASPI", receiptMessageId: msg.message_id });
  }
  if (st.step === "pay") return askPay(chatId, lang);
  return sendMessage(chatId, s.help);
}

/** Order total exactly as createOrder will compute it (goods after auto discounts + delivery fee). */
async function quoteAmount(st: OrderState) {
  const [p, discounts, settings] = await Promise.all([prisma.product.findUnique({ where: { id: st.productId } }), liveAutoDiscounts(), getSettings()]);
  if (!p) return null;
  const goods = bestPrice(p, discounts).price * (st.qty ?? 1);
  let fee = 0;
  if (st.method === "DELIVERY") {
    const freeFrom = intSetting(settings.freeDeliveryFrom);
    fee = freeFrom > 0 && goods >= freeFrom ? 0 : intSetting(settings.deliveryFee);
  }
  return { total: goods + fee, kaspiPhone: settings.kaspiPhone.trim(), kaspiName: settings.kaspiName.trim() };
}

function askPay(chatId: string, lang: Lang) {
  const s = T[lang];
  return sendMessage(chatId, s.payHow, { reply_markup: { inline_keyboard: [[{ text: s.payKaspi, callback_data: "pay:KASPI" }], [{ text: s.payCash, callback_data: "pay:CASH" }]] } });
}

function askMethod(chatId: string, lang: Lang) {
  const s = T[lang];
  return sendMessage(chatId, s.method, { reply_markup: { inline_keyboard: [[{ text: s.pickup, callback_data: "m:PICKUP" }, { text: s.delivery, callback_data: "m:DELIVERY" }]] } });
}

async function askConfirm(chatId: string, lang: Lang, st: OrderState) {
  const s = T[lang];
  const [p, discounts] = await Promise.all([prisma.product.findUnique({ where: { id: st.productId } }), liveAutoDiscounts()]);
  if (!p) return sendMessage(chatId, s.unavailable);
  const price = bestPrice(p, discounts).price;
  const t = getDict(lang);
  const text = [
    `<b>${escapeHtml(lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk)}</b> × ${st.qty} = ${formatKZT(price * (st.qty ?? 1))}`,
    `👤 ${escapeHtml(st.name ?? "")}, ${st.phone}`,
    `🚚 ${t.deliveryMethod[st.method ?? "PICKUP"]}${st.address ? ": " + escapeHtml(st.address) : ""}`,
    st.method === "DELIVERY" ? `<i>${s.deliveryNote}</i>` : "",
    "",
    s.confirm,
  ].filter((x) => x !== "").join("\n");
  return sendMessage(chatId, text, { reply_markup: { inline_keyboard: [[{ text: s.yes, callback_data: "c:yes" }, { text: s.no, callback_data: "c:no" }]] } });
}

async function finishOrder(chatId: string, lang: Lang, st: OrderState, pay: { paymentMethod?: string; receiptMessageId?: number } = {}) {
  const s = T[lang];
  try {
    const kaspi = pay.paymentMethod === "KASPI";
    const order = await createOrder({
      customer: { name: st.name!, phone: st.phone!, address: st.address ?? null },
      items: [{ productId: st.productId, quantity: st.qty ?? 1 }],
      deliveryMethod: st.method ?? "PICKUP",
      deliveryAddress: st.address ?? null,
      source: "TELEGRAM",
      telegramChatId: chatId,
      paymentMethod: pay.paymentMethod ?? null,
      internalNote: kaspi ? "Kaspi чек отправлен в Telegram — проверьте поступление перед подтверждением." : null,
      actor: "telegram",
      admin: false,
    });
    await clearState(chatId);
    const head = kaspi ? `${s.kaspiDone}${order.number}\n${s.total}: ${formatKZT(order.total)}\n${s.kaspiCheck}` : `${s.done}${order.number}\n${s.total}: ${formatKZT(order.total)}`;
    await sendMessage(chatId, head, { reply_markup: mainMenu(lang) });
    await notifyAdminsNewOrder(order);
    if (kaspi && pay.receiptMessageId) {
      const note = `💳 Kaspi чек — заказ №${order.number}, сумма ${formatKZT(order.total)}${st.amount && st.amount !== order.total ? ` (клиенту показано ${formatKZT(st.amount)})` : ""}. Проверьте поступление в Kaspi.`;
      for (const id of adminChatIds()) {
        await tgCall("copyMessage", { chat_id: id, from_chat_id: chatId, message_id: pay.receiptMessageId, caption: note });
      }
    }
  } catch (e) {
    await clearState(chatId);
    const msg = e instanceof OrderError && e.code === "STOCK" ? s.stock : s.unavailable;
    await sendMessage(chatId, msg, { reply_markup: mainMenu(lang) });
  }
}

// ───────── Admin commands ─────────
const STATUS_ALIASES: Record<string, OrderStatus> = {
  new: "NEW", confirmed: "CONFIRMED", confirm: "CONFIRMED", preparing: "PREPARING", prep: "PREPARING",
  delivered: "DELIVERED", done: "DELIVERED", cancelled: "CANCELLED", cancel: "CANCELLED",
};

async function adminCommand(chatId: string, cmd: string, args: string[]): Promise<boolean> {
  const t = getDict("ru");
  if (cmd === "/orders") {
    const orders = await prisma.order.findMany({ where: { status: { in: ["NEW", "CONFIRMED", "PREPARING"] } }, orderBy: { createdAt: "desc" }, take: 15 });
    await sendMessage(chatId, orders.length ? orders.map((o) => `№${o.number} · ${t.status[o.status]} · ${escapeHtml(o.customerName)} · ${formatKZT(o.total)}`).join("\n") : "Нет открытых заказов.");
    return true;
  }
  if (cmd === "/order") {
    const o = await prisma.order.findUnique({ where: { number: parseInt(args[0] ?? "", 10) || -1 }, include: { items: true } });
    if (!o) return !!(await sendMessage(chatId, "Заказ не найден."));
    await sendMessage(chatId, [
      `<b>№${o.number}</b> · ${t.status[o.status]} · ${t.payment[o.paymentStatus]}`,
      `${escapeHtml(o.customerName)}, ${o.customerPhone}`,
      `${t.deliveryMethod[o.deliveryMethod]}${o.deliveryAddress ? ": " + escapeHtml(o.deliveryAddress) : ""}`,
      ...o.items.map((i) => `• ${escapeHtml(i.productName)} × ${i.quantity} = ${formatKZT(i.lineTotal)}`),
      `<b>${formatKZT(o.total)}</b>`,
    ].join("\n"));
    return true;
  }
  if (cmd === "/status") {
    const n = parseInt(args[0] ?? "", 10);
    const status = STATUS_ALIASES[(args[1] ?? "").toLowerCase()] ?? ((args[1] ?? "").toUpperCase() as OrderStatus);
    if (!n || !["NEW", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"].includes(status)) {
      await sendMessage(chatId, "Использование: /status 12 confirmed|preparing|delivered|cancelled");
      return true;
    }
    const o = await prisma.order.findUnique({ where: { number: n } });
    if (!o) return !!(await sendMessage(chatId, "Заказ не найден."));
    const updated = await updateOrderStatus(o.id, status, `telegram:${chatId}`);
    let note = "";
    if (updated.telegramChatId) {
      const c = await prisma.telegramChat.findUnique({ where: { chatId: updated.telegramChatId } });
      const r = await notifyCustomerStatus(updated, c?.lang === "ru" ? "ru" : "kk");
      note = r.ok ? " (клиент уведомлён)" : "";
    }
    await sendMessage(chatId, `№${n}: ${t.status[status]}${note}`);
    return true;
  }
  if (cmd === "/stats") {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const [day, month, open] = await Promise.all([
      financeReport(periodStart("day", now), tomorrow, "day"),
      financeReport(periodStart("month", now), tomorrow, "month"),
      prisma.order.count({ where: { status: { in: ["NEW", "CONFIRMED", "PREPARING"] } } }),
    ]);
    await sendMessage(chatId, [
      `📊 <b>Сегодня</b>: выручка ${formatKZT(day.summary.revenue)}, заказов доставлено ${day.summary.orders}`,
      `📅 <b>Месяц</b>: выручка ${formatKZT(month.summary.revenue)}, валовая прибыль ${formatKZT(month.summary.grossProfit)}, чистая прибыль ${formatKZT(month.summary.netProfit)}`,
      `🕒 Открытых заказов: ${open}`,
    ].join("\n"));
    return true;
  }
  if (cmd === "/lowstock") {
    const rows = await prisma.$queryRaw<{ nameRu: string; stock: number }[]>`SELECT "nameRu", stock FROM "Product" WHERE "isActive" = true AND availability = 'AUTO' AND stock <= "lowStockThreshold" ORDER BY stock ASC LIMIT 30`;
    await sendMessage(chatId, rows.length ? rows.map((r) => `• ${escapeHtml(r.nameRu)}: ${r.stock}`).join("\n") : "Все запасы в норме.");
    return true;
  }
  if (cmd === "/adminhelp") {
    await sendMessage(chatId, "/orders — открытые заказы\n/order 12 — детали заказа\n/status 12 delivered — сменить статус\n/stats — статистика\n/lowstock — малые остатки");
    return true;
  }
  return false;
}

// ───────── Entry point ─────────
export async function handleUpdate(update: TgUpdate) {
  if (update.callback_query) return handleCallback(update.callback_query);
  const msg = update.message;
  if (!msg || msg.chat.type !== "private") return;
  const chatId = String(msg.chat.id);
  const chat = await chatOf(chatId, msg.from);
  const lang: Lang = chat.lang === "ru" ? "ru" : "kk";
  const s = T[lang];
  const text = (msg.text || "").trim();
  const [cmdRaw, ...args] = text.split(/\s+/);
  const cmd = cmdRaw?.startsWith("/") ? cmdRaw.split("@")[0].toLowerCase() : "";

  if (cmd === "/myid") return sendMessage(chatId, `Chat ID: <code>${chatId}</code>`);
  if (cmd && isAdminChat(chatId) && (await adminCommand(chatId, cmd, args))) return;
  if (cmd === "/start" || cmd === "/help") {
    await clearState(chatId);
    return sendMessage(chatId, cmd === "/help" ? s.help : s.welcome, { reply_markup: mainMenu(lang) });
  }
  if (cmd === "/cancel") {
    await clearState(chatId);
    return sendMessage(chatId, s.cancelled, { reply_markup: mainMenu(lang) });
  }
  if (cmd === "/lang" || text === T.kk.lang || text === T.ru.lang) {
    return sendMessage(chatId, "Тілді таңдаңыз / Выберите язык:", { reply_markup: { inline_keyboard: [[{ text: "Қазақша", callback_data: "l:kk" }, { text: "Русский", callback_data: "l:ru" }]] } });
  }
  if (cmd === "/catalog" || text === T.kk.catalog || text === T.ru.catalog) {
    await clearState(chatId);
    return showCategories(chatId, lang);
  }
  if (cmd === "/search" && args.length) return searchAndList(chatId, lang, args.join(" "));
  if (cmd === "/search" || text === T.kk.search || text === T.ru.search) {
    await clearState(chatId);
    return sendMessage(chatId, s.searchPrompt);
  }

  const state = chat.state as OrderState | null;
  if (state && state.step) return orderStep(chatId, lang, state, msg);
  if (text && !cmd) return searchAndList(chatId, lang, text);
  return sendMessage(chatId, s.help, { reply_markup: mainMenu(lang) });
}

function searchAndList(chatId: string, lang: Lang, q: string) {
  const s = q.slice(0, 100);
  return listProducts(chatId, lang, {
    OR: [{ nameKk: { contains: s, mode: "insensitive" } }, { nameRu: { contains: s, mode: "insensitive" } }, { sku: { contains: s, mode: "insensitive" } }],
  });
}

async function handleCallback(cb: TgCallback) {
  await tgCall("answerCallbackQuery", { callback_query_id: cb.id });
  const chatIdNum = cb.message?.chat.id;
  if (!chatIdNum || cb.message?.chat.type !== "private") return;
  const chatId = String(chatIdNum);
  const chat = await chatOf(chatId, cb.from);
  let lang: Lang = chat.lang === "ru" ? "ru" : "kk";
  const [kind, value] = (cb.data || "").split(":");
  const state = chat.state as OrderState | null;

  if (kind === "l" && (value === "kk" || value === "ru")) {
    lang = value;
    await prisma.telegramChat.update({ where: { chatId }, data: { lang } });
    return sendMessage(chatId, T[lang].welcome, { reply_markup: mainMenu(lang) });
  }
  if (kind === "cat") return listProducts(chatId, lang, value === "all" ? {} : { categoryId: value });
  if (kind === "p") return showProduct(chatId, lang, value);
  if (kind === "o") return startOrder(chatId, lang, value);
  if (kind === "m" && state?.step === "method" && (value === "PICKUP" || value === "DELIVERY")) {
    if (value === "DELIVERY") {
      await setState(chatId, { ...state, method: value, step: "address" });
      return sendMessage(chatId, T[lang].address);
    }
    const next: OrderState = { ...state, method: "PICKUP", address: undefined, step: "confirm" };
    await setState(chatId, next);
    return askConfirm(chatId, lang, next);
  }
  if (kind === "c" && state?.step === "confirm") {
    if (value === "yes") {
      const q = await quoteAmount(state);
      if (!q) return sendMessage(chatId, T[lang].unavailable);
      if (!q.kaspiPhone) return finishOrder(chatId, lang, state);
      await setState(chatId, { ...state, step: "pay" });
      return askPay(chatId, lang);
    }
    await clearState(chatId);
    return sendMessage(chatId, T[lang].cancelled, { reply_markup: mainMenu(lang) });
  }
  if (kind === "pay" && state?.step === "pay") {
    if (value === "CASH") return finishOrder(chatId, lang, state, { paymentMethod: "CASH" });
    if (value === "KASPI") {
      const q = await quoteAmount(state);
      if (!q || !q.kaspiPhone) return finishOrder(chatId, lang, state);
      await setState(chatId, { ...state, step: "receipt", amount: q.total });
      return sendMessage(chatId, T[lang].kaspiInfo(formatKZT(q.total), escapeHtml(q.kaspiPhone), escapeHtml(q.kaspiName)));
    }
  }
}

export const BOT_COMMANDS = [
  { command: "start", description: "Бастау / Начать" },
  { command: "catalog", description: "Каталог" },
  { command: "search", description: "Іздеу / Поиск" },
  { command: "cancel", description: "Болдырмау / Отмена" },
  { command: "lang", description: "Тіл / Язык" },
  { command: "myid", description: "Chat ID" },
];
