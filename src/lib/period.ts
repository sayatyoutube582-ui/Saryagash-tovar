import { localDayStart, toLocalYmd, type Granularity } from "./finance";

/** Parse ?from=YYYY-MM-DD&to=YYYY-MM-DD&g=day|week|month; defaults to the current month. `to` is inclusive. */
export function parsePeriod(sp: { from?: string | null; to?: string | null; g?: string | null }) {
  const now = new Date();
  const todayYmd = toLocalYmd(now);
  const fromYmd = sp.from && localDayStart(sp.from) ? sp.from : todayYmd.slice(0, 8) + "01";
  const toYmd = sp.to && localDayStart(sp.to) ? sp.to : todayYmd;
  const from = localDayStart(fromYmd)!;
  const to = new Date(localDayStart(toYmd)!.getTime() + 86400000);
  const g: Granularity = sp.g === "week" || sp.g === "month" ? sp.g : "day";
  return { from, to: to > from ? to : new Date(from.getTime() + 86400000), fromYmd, toYmd, g };
}
