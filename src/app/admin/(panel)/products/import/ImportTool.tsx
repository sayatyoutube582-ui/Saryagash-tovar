"use client";
import { useState, useTransition } from "react";
import Papa from "papaparse";
import { Download, Loader2, Upload } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { PRODUCT_CSV_COLUMNS, toCsv } from "@/lib/csv";
import { importProducts, type ImportResult } from "./actions";

export function ImportTool() {
  const { t } = useT();
  const i = t.admin.import;
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, start] = useTransition();

  const downloadTemplate = () => {
    const csv = toCsv([...PRODUCT_CSV_COLUMNS], [["", "", "", "", "", "", "", "", "", "", "", "", "3", "household-cleaning", "0", "1", "AUTO"]]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "products-template.csv";
    a.click();
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    setFileName(f.name);
    setResult(null);
    Papa.parse<Record<string, string>>(f, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.replace(/^﻿/, "").trim(),
      complete: (res) => setRows(res.data.filter((r) => Object.values(r).some((v) => v && v.trim()))),
    });
  };

  const cols = rows[0] ? Object.keys(rows[0]) : [];
  return (
    <div className="space-y-6">
      <div className="card space-y-4 p-5">
        <p className="text-sm text-muted">{i.help}</p>
        <p className="text-xs text-muted">
          <b>Columns:</b> <code className="rounded bg-sage-50 px-1">{PRODUCT_CSV_COLUMNS.join(", ")}</code>. category = slug / name. availability = AUTO | IN_STOCK | ON_REQUEST | UNAVAILABLE.
        </p>
        <p className="rounded-xl bg-gold-100/60 px-4 py-3 text-xs text-gold-600">{t.admin.products.dataNotice}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={downloadTemplate} className="btn-outline"><Download className="h-4 w-4" />{i.template}</button>
          <label className="btn-primary cursor-pointer">
            <Upload className="h-4 w-4" /> {i.file}
            <input type="file" accept=".csv,text/csv" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {fileName && <span className="self-center text-sm text-muted">{fileName} — {rows.length}</span>}
        </div>
      </div>

      {rows.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">{i.preview}</h2>
          <div className="max-h-96 overflow-auto rounded-xl border border-line">
            <table className="table-x text-xs">
              <thead><tr><th>#</th>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, 50).map((r, idx) => (
                  <tr key={idx}><td>{idx + 2}</td>{cols.map((c) => <td key={c} className="max-w-48 truncate">{r[c]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" disabled={pending} onClick={() => start(async () => setResult(await importProducts(rows)))} className="btn-primary mt-4">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} {i.run} ({rows.length})
          </button>
        </div>
      )}

      {result && (
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">{i.result}</h2>
          <p className="text-sm">{i.created}: <b>{result.created}</b> · {i.updated}: <b>{result.updated}</b> · {i.skipped}: <b>{result.skipped.length}</b></p>
          {result.skipped.length > 0 && (
            <ul className="mt-3 max-h-60 overflow-auto text-xs text-red-700">
              {result.skipped.map((s, idx) => <li key={idx}>Row {s.row}: {s.reason}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
