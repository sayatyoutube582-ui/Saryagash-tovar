"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clientIp, createSession, destroySession, isLoginBlocked, recordLoginAttempt, verifyPassword } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import type { ActionState } from "@/lib/action";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(1).max(200) });

// Constant dummy hash so response time doesn't reveal whether the email exists.
const DUMMY_HASH = "$2b$12$bFfdQdJ5AQPQP6Fv/xmE4.VyIl4IPCebWKKwxK6ZUZN2Rsq6Fmmm.";

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const { t } = await getT();
  const parsed = schema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: t.admin.invalidLogin };
  const { email, password } = parsed.data;
  const ip = await clientIp();
  if (await isLoginBlocked(email, ip)) return { error: t.admin.tooManyAttempts };

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok || !user.isActive) {
    await recordLoginAttempt(email, ip, false);
    return { error: t.admin.invalidLogin };
  }
  await recordLoginAttempt(email, ip, true);
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
