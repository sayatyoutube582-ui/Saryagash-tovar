import { z } from "zod";
import { normalizePhone } from "./phone";

export const phoneSchema = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizePhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "phone" });
      return z.NEVER;
    }
    return n;
  });

const str = (max: number) => z.string().trim().max(max);
const optStr = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const cartItemsSchema = z
  .array(z.object({ productId: z.string().min(1).max(40), quantity: z.number().int().min(1).max(999) }))
  .min(1)
  .max(100);

export const publicOrderSchema = z
  .object({
    name: str(100).min(2),
    phone: phoneSchema,
    method: z.enum(["PICKUP", "DELIVERY"]),
    address: optStr(300),
    note: optStr(1000),
    promo: optStr(40),
    consent: z.boolean().optional().default(false),
    viaWhatsApp: z.boolean().optional().default(false),
    website: z.string().max(0).optional(), // honeypot — must stay empty
    items: cartItemsSchema,
  })
  .refine((v) => v.method === "PICKUP" || (v.address && v.address.length >= 3), { path: ["address"], message: "address" });

export const intField = z.coerce.number().int().min(0).max(1_000_000_000);

export const productSchema = z.object({
  nameKk: str(200),
  nameRu: str(200),
  slug: str(100).optional(),
  sku: optStr(60),
  shortKk: optStr(300),
  shortRu: optStr(300),
  descriptionKk: optStr(10000),
  descriptionRu: optStr(10000),
  volume: optStr(60),
  price: intField,
  cost: intField,
  stock: z.coerce.number().int().min(-100000).max(1_000_000),
  lowStockThreshold: intField,
  categoryId: optStr(40),
  availability: z.enum(["AUTO", "IN_STOCK", "ON_REQUEST", "UNAVAILABLE"]),
  featured: z.boolean(),
  isActive: z.boolean(),
  imageIds: z.array(z.string().max(40)).max(12),
}).refine((v) => v.nameKk || v.nameRu, { path: ["nameKk"], message: "name" });

export const categorySchema = z.object({
  nameKk: str(100).min(1),
  nameRu: str(100).min(1),
  slug: str(80).optional(),
  descriptionKk: optStr(1000),
  descriptionRu: optStr(1000),
  sortOrder: z.coerce.number().int().min(-1000).max(1000),
  isActive: z.boolean(),
});

export const customerSchema = z.object({
  name: str(100).min(1),
  phone: phoneSchema,
  address: optStr(300),
  notes: optStr(5000),
  marketingConsent: z.boolean(),
});

export const expenseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.enum(["PRODUCT_PURCHASE", "DELIVERY", "ADVERTISING", "OTHER"]),
  amount: z.coerce.number().int().min(1).max(1_000_000_000),
  description: optStr(500),
});

export const discountSchema = z.object({
  name: str(100).min(1),
  code: optStr(40).transform((v) => (v ? v.toUpperCase().replace(/\s+/g, "") : null)),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1).max(10_000_000),
  scope: z.enum(["ALL", "CATEGORY", "PRODUCT"]),
  categoryId: optStr(40),
  productId: optStr(40),
  startsAt: optStr(20),
  endsAt: optStr(20),
  isActive: z.boolean(),
}).refine((v) => v.type !== "PERCENT" || v.value <= 100, { path: ["value"], message: "percent" });

export const adminLineSchema = z.object({
  productId: z.string().max(40).optional().nullable(),
  productName: z.string().max(200).optional(),
  quantity: z.number().int().min(1).max(999),
  unitPrice: z.number().int().min(0).max(100_000_000).optional(),
  unitCost: z.number().int().min(0).max(100_000_000).optional(),
});

export function fdBool(fd: FormData, k: string) {
  const v = fd.get(k);
  return v === "on" || v === "true" || v === "1";
}

export function fdObj(fd: FormData) {
  const o: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") o[k] = v;
  return o;
}
