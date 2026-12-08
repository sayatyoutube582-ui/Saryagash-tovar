import "server-only";
import { prisma } from "./db";

/** All editable business settings with safe defaults (no invented contact data). */
export const SETTING_DEFAULTS = {
  storeName: "SAYAT ERSAG BUSINESS",
  phone: "",
  whatsapp: "",
  telegramUsername: "",
  instagram: "",
  kaspiPhone: "",
  kaspiName: "",
  addressKk: "Сарыағаш қ., Түркістан облысы",
  addressRu: "г. Сарыагаш, Туркестанская область",
  workingHoursKk: "",
  workingHoursRu: "",
  deliveryFee: "0",
  freeDeliveryFrom: "0",
  deliveryInfoKk:
    "Тапсырыстарды Сарыағаш қаласы бойынша жеткіземіз. Жеткізу уақыты мен шарттары тапсырысты растау кезінде телефон арқылы келісіледі.",
  deliveryInfoRu:
    "Доставляем заказы по городу Сарыагаш. Время и условия доставки согласовываются по телефону при подтверждении заказа.",
  pickupInfoKk: "",
  pickupInfoRu: "",
  heroTitleKk: "",
  heroTitleRu: "",
  heroSubtitleKk: "",
  heroSubtitleRu: "",
  aboutKk: "",
  aboutRu: "",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

export async function getSettings(): Promise<Settings> {
  const rows = await prisma.setting.findMany();
  const out = { ...SETTING_DEFAULTS } as Settings;
  for (const r of rows) {
    if (r.key in SETTING_DEFAULTS) out[r.key as SettingKey] = r.value;
  }
  return out;
}

export function intSetting(v: string): number {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export async function saveSettings(values: Partial<Settings>) {
  await prisma.$transaction(
    Object.entries(values).map(([key, value]) =>
      prisma.setting.upsert({ where: { key }, create: { key, value: value ?? "" }, update: { value: value ?? "" } }),
    ),
  );
}
