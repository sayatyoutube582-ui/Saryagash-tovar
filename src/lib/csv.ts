/** RFC4180 CSV serialization with BOM (so Excel opens Cyrillic correctly). Guards against CSV formula injection. */
export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const esc = (v: string | number | null | undefined) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [headers, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
}

export const PRODUCT_CSV_COLUMNS = [
  "sku", "slug", "nameKk", "nameRu", "shortKk", "shortRu", "descriptionKk", "descriptionRu", "volume",
  "price", "cost", "stock", "lowStockThreshold", "category", "featured", "isActive", "availability",
] as const;
