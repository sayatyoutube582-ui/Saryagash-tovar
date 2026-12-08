"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminLineSchema, phoneSchema } from "@/lib/validation";
import { createOrder, updateOrderItems, updateOrderStatus, updateOrderPayment, OrderError } from "@/lib/orders";
import { notifyAdminsNewOrder, notifyCustomerStatus } from "@/lib/telegram";
import { getT } from "@/lib/i18n/server";
import type { ActionState } from "@/lib/action";

const money = z.number().int().min(0).max(100_000_000);

const createSchema = z.object({
  customerId: z.string().max(40).optional().nullable(),
  newCustomer: z.object({ name: z.string().trim().min(1).max(100), phone: phoneSchema, address: z.string().max(300).optional() }).optional().nullable(),
  items: z.array(adminLineSchema).min(1).max(100),
  deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
  deliveryAddress: z.string().trim().max(300).optional().nullable(),
  deliveryFee: money,
  extraDiscount: money,
  customerNote: z.string().trim().max(1000).optional().nullable(),
  internalNote: z.string().trim().max(5000).optional().nullable(),
  source: z.enum(["WEBSITE", "WHATSAPP", "TELEGRAM", "MANUAL"]),
  status: z.enum(["NEW", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"]),
});

async function orderErrorMessage(e: unknown) {
  const { t } = await getT();
  if (e instanceof OrderError) {
    if (e.code === "LOCKED") return t.admin.orders.locked;
    if (e.code === "EMPTY") return t.checkout.errors.empty;
    return `${t.common.error}: ${e.code}`;
  }
  console.error(e);
  return t.common.error;
}

export async function createAdminOrder(payload: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = createSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const d = parsed.data;
  if (!d.customerId && !d.newCustomer) return { error: (await getT()).t.admin.orders.selectCustomer };
  let id: string;
  try {
    const order = await createOrder({
      customerId: d.customerId || null,
      customer: d.customerId ? undefined : { name: d.newCustomer!.name, phone: d.newCustomer!.phone, address: d.newCustomer!.address || d.deliveryAddress },
      items: d.items,
      deliveryMethod: d.deliveryMethod,
      deliveryAddress: d.deliveryAddress,
      deliveryFee: d.deliveryFee,
      extraDiscount: d.extraDiscount,
      customerNote: d.customerNote,
      internalNote: d.internalNote,
      source: d.source,
      status: d.status,
      actor: admin.email,
      admin: true,
    });
    id = order.id;
  } catch (e) {
    return { error: await orderErrorMessage(e) };
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${id}`);
}

const itemsSchema = z.object({ items: z.array(adminLineSchema).min(1).max(100), deliveryFee: money, extraDiscount: money });

export async function saveOrderItems(orderId: string, payload: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = itemsSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  try {
    await updateOrderItems(orderId, parsed.data.items, { deliveryFee: parsed.data.deliveryFee, extraDiscount: parsed.data.extraDiscount, actor: admin.email });
  } catch (e) {
    return { error: await orderErrorMessage(e) };
  }
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function setOrderStatus(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = String(fd.get("id"));
  const status = z.enum(["NEW", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"]).safeParse(fd.get("status"));
  if (!status.success) return { error: "status" };
  try {
    const order = await updateOrderStatus(id, status.data, admin.email);
    if (fd.get("notify") === "on" && order.telegramChatId) {
      const chat = await prisma.telegramChat.findUnique({ where: { chatId: order.telegramChatId } });
      const r = await notifyCustomerStatus(order, chat?.lang === "ru" ? "ru" : "kk");
      if (!r.ok) {
        revalidatePath(`/admin/orders/${id}`);
        return { ok: true, message: `Telegram: ${r.reason}` };
      }
    }
  } catch (e) {
    return { error: await orderErrorMessage(e) };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function setPayment(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = z
    .object({
      id: z.string().max(40),
      paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID", "REFUNDED"]),
      amountPaid: z.coerce.number().int().min(0).max(100_000_000).optional(),
      paymentMethod: z.string().trim().max(60).optional(),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "invalid" };
  try {
    await updateOrderPayment(parsed.data.id, { paymentStatus: parsed.data.paymentStatus, amountPaid: parsed.data.amountPaid, paymentMethod: parsed.data.paymentMethod || null }, admin.email);
  } catch (e) {
    return { error: await orderErrorMessage(e) };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function saveOrderInfo(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = z
    .object({
      id: z.string().max(40),
      deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
      deliveryAddress: z.string().trim().max(300).optional(),
      customerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(5000).optional(),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "invalid" };
  const { id, ...d } = parsed.data;
  await prisma.order.update({
    where: { id },
    data: {
      deliveryMethod: d.deliveryMethod,
      deliveryAddress: d.deliveryAddress || null,
      customerNote: d.customerNote || null,
      internalNote: d.internalNote || null,
      events: { create: { message: "info_updated", actor: admin.email } },
    },
  });
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}

export async function deleteOrder(fd: FormData) {
  const admin = await requireAdmin();
  const id = String(fd.get("id"));
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) redirect("/admin/orders");
  // Return goods to stock first (cancelling does that), then delete.
  if (order.status !== "CANCELLED") await updateOrderStatus(id, "CANCELLED", admin.email);
  await prisma.order.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  redirect("/admin/orders");
}

export async function resendAdminNotification(fd: FormData) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id: String(fd.get("id")) }, include: { items: true } });
  if (order) await notifyAdminsNewOrder(order);
}
