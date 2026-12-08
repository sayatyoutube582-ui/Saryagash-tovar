"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin, requireOwner, hashPassword, verifyPassword, destroySession } from "@/lib/auth";
import { saveSettings, SETTING_DEFAULTS, type SettingKey } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import type { ActionState } from "@/lib/action";

export async function saveBusinessSettings(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const values: Partial<Record<SettingKey, string>> = {};
  for (const key of Object.keys(SETTING_DEFAULTS) as SettingKey[]) {
    const v = fd.get(key);
    if (typeof v === "string") values[key] = v.trim().slice(0, 3000);
  }
  for (const k of ["deliveryFee", "freeDeliveryFrom"] as const) {
    if (values[k] !== undefined) values[k] = String(Math.max(0, parseInt(values[k] || "0", 10) || 0));
  }
  if (values.whatsapp) values.whatsapp = values.whatsapp.replace(/\D/g, "");
  if (values.phone) {
    const d = values.phone.replace(/\D/g, "");
    values.phone = d ? "+" + (d.length === 10 ? "7" + d : d.replace(/^8/, "7")) : "";
  }
  await saveSettings(values);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function changePassword(_p: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const { t } = await getT();
  const parsed = z.object({ current: z.string().min(1).max(200), next: z.string().min(10).max(200) }).safeParse({ current: fd.get("current"), next: fd.get("next") });
  if (!parsed.success) return { error: t.admin.settings.newPassword };
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) return { error: t.admin.settings.wrongPassword };
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash: await hashPassword(parsed.data.next), sessionVersion: { increment: 1 } }, // signs out all sessions
  });
  await destroySession();
  redirect("/admin/login");
}

export async function addAdmin(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireOwner();
  const parsed = z
    .object({ email: z.string().trim().toLowerCase().email().max(200), name: z.string().trim().min(1).max(100), password: z.string().min(10).max(200), role: z.enum(["OWNER", "MANAGER"]) })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`).join("; ") };
  if (await prisma.adminUser.findUnique({ where: { email: parsed.data.email } })) return { error: "Email exists" };
  await prisma.adminUser.create({ data: { email: parsed.data.email, name: parsed.data.name, role: parsed.data.role, passwordHash: await hashPassword(parsed.data.password) } });
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function toggleAdmin(fd: FormData) {
  const me = await requireOwner();
  const id = String(fd.get("id"));
  if (id === me.id) return; // cannot deactivate yourself
  const u = await prisma.adminUser.findUnique({ where: { id } });
  if (!u) return;
  await prisma.adminUser.update({ where: { id }, data: { isActive: !u.isActive, sessionVersion: { increment: 1 } } });
  revalidatePath("/admin/settings");
}
