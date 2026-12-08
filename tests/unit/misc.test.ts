import { describe, it, expect } from "vitest";
import { normalizePhone, whatsappLink } from "@/lib/phone";
import { slugify, formatKZT } from "@/lib/format";
import { toCsv } from "@/lib/csv";
import { bucketKey, localDayStart, toLocalYmd } from "@/lib/finance";

describe("phone", () => {
  it("normalizes Kazakhstan numbers", () => {
    expect(normalizePhone("8 701 123 45 67")).toBe("+77011234567");
    expect(normalizePhone("+7 (701) 123-45-67")).toBe("+77011234567");
    expect(normalizePhone("7011234567")).toBe("+77011234567");
    expect(normalizePhone("12345")).toBeNull();
    expect(whatsappLink("+7 701 123 45 67", "Сәлем")).toBe("https://wa.me/77011234567?text=%D0%A1%D3%99%D0%BB%D0%B5%D0%BC");
  });
});

describe("format", () => {
  it("slugifies Kazakh and Russian", () => {
    expect(slugify("Кір жуу ұнтағы")).toBe("kir-zhuu-untagy");
    expect(slugify("Шампунь 500 мл")).toBe("shampun-500-ml");
  });
  it("formats KZT", () => {
    expect(formatKZT(1234567)).toBe("1 234 567 ₸");
    expect(formatKZT(-500)).toBe("−500 ₸");
  });
});

describe("csv", () => {
  it("escapes and neutralizes formulas", () => {
    const s = toCsv(["a", "b"], [["=SUM(A1)", 'x,"y"'], [-5, null]]);
    expect(s).toContain("'=SUM(A1)");
    expect(s).toContain('"x,""y"""');
    expect(s).toContain("\r\n-5,");
  });
});

describe("business-time buckets (UTC+5)", () => {
  it("assigns late-evening UTC to the next local day", () => {
    const d = new Date("2026-03-31T20:30:00Z"); // 01:30 on Apr 1 in Kazakhstan
    expect(toLocalYmd(d)).toBe("2026-04-01");
    expect(bucketKey(d, "month")).toBe("2026-04");
    expect(bucketKey(d, "day")).toBe("2026-04-01");
  });
  it("weeks start on Monday", () => {
    expect(bucketKey(new Date("2026-12-06T10:00:00Z"), "week")).toBe("2026-11-30"); // Sunday
    expect(bucketKey(new Date("2026-12-07T10:00:00Z"), "week")).toBe("2026-12-07"); // Monday
  });
  it("local day start is 19:00 UTC of the previous day", () => {
    expect(localDayStart("2026-04-01")!.toISOString()).toBe("2026-03-31T19:00:00.000Z");
  });
});
