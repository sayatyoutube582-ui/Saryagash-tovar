"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { customerSchema, fdBool, fdObj } from "@/lib/validation";
import { zodFieldErrors, type ActionState } from "@/lib/action";
import { getT } from "@/lib/i18n/server";

export async function saveCustomer(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const { t } = await getT();
  const id = (fd.get("id") as string) || null;
  const parsed = customerSchema.safeParse({ ...fdObj(fd), marketingConsent: fdBool(fd, "marketingConsent") });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const clash = await prisma.customer.findUnique({ where: { phone: d.phone } });
  if (clash && clash.id !== id) return { error: t.admin.customers.phoneTaken };
  if (id) {
    const prev = await prisma.customer.findUnique({ where: { id } });
    await prisma.customer.update({
      where: { id },
      data: { ...d, consentAt: d.marketingConsent ? prev?.consentAt ?? new Date() : null },
    });
    revalidatePath(`/admin/customers/${id}`);
    return { ok: true };
  }
  const c = await prisma.customer.create({ data: { ...d, consentAt: d.marketingConsent ? new Date() : null } });
  redirect(`/admin/customers/${c.id}`);
}

export async function deleteCustomer(fd: FormData) {
  await requireAdmin();
  // Orders keep the customer's name/phone snapshot.
  await prisma.customer.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  redirect("/admin/customers");
}
