"use server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { normalizePhone } from "@/lib/phone";

export type TrackState = { error?: "notFound" | "tooMany" };

/** Look up an order by number + the phone it was placed with, then open its private status page. */
export async function trackOrder(_p: TrackState, fd: FormData): Promise<TrackState> {
  const ip = await clientIp();
  if (!rateLimit(`track:${ip}`, 10, 10 * 60_000)) return { error: "tooMany" };
  const number = parseInt(String(fd.get("number") ?? "").replace(/\D/g, ""), 10);
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  if (!Number.isInteger(number) || number < 1 || number > 2_000_000_000 || !phone) return { error: "notFound" };
  const order = await prisma.order.findFirst({ where: { number, customerPhone: phone }, select: { publicToken: true } });
  if (!order) return { error: "notFound" };
  redirect(`/order/${order.publicToken}`);
}
