"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { expenseSchema, fdObj } from "@/lib/validation";
import { localDayStart } from "@/lib/finance";
import { zodFieldErrors, type ActionState } from "@/lib/action";

export async function saveExpense(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = expenseSchema.safeParse(fdObj(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const { date, ...d } = parsed.data;
  // Store at local noon so the expense stays on the chosen calendar day in any timezone math.
  const at = new Date(localDayStart(date)!.getTime() + 12 * 3600000);
  const id = (fd.get("id") as string) || null;
  if (id) await prisma.expense.update({ where: { id }, data: { ...d, date: at } });
  else await prisma.expense.create({ data: { ...d, date: at } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteExpense(fd: FormData) {
  await requireAdmin();
  await prisma.expense.delete({ where: { id: String(fd.get("id")) } }).catch(() => null);
  revalidatePath("/admin", "layout");
}
