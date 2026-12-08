"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Trash2, Upload } from "lucide-react";

/** Downscale on the client (max 1600px, WebP) so uploads stay small, then upload one by one. */
async function resize(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  return blob && blob.size < file.size ? blob : file;
}

export function ImageUploader({ name, initial, label, max = 8, deleteLabel }: { name: string; initial: string[]; label: string; max?: number; deleteLabel: string }) {
  const [ids, setIds] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    for (const f of Array.from(files).slice(0, max - ids.length)) {
      try {
        const blob = await resize(f);
        const fd = new FormData();
        fd.append("file", blob, f.name);
        const res = await fetch("/api/admin/images", { method: "POST", body: fd });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setIds((p) => [...p, body.id]);
      } catch (e) {
        setError(`${f.name}: ${(e as Error).message}`);
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  };
  const move = (i: number, d: number) =>
    setIds((p) => {
      const n = [...p];
      const j = i + d;
      if (j < 0 || j >= n.length) return p;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div>
      {ids.map((id) => <input key={id} type="hidden" name={name} value={id} />)}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {ids.map((id, i) => (
          <div key={id} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-sage-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/images/${id}`} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-white">1</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-sage-50" aria-label="←"><ArrowLeft className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setIds((p) => p.filter((x) => x !== id))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label={deleteLabel}><Trash2 className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-sage-50" aria-label="→"><ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        {ids.length < max && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-sage-200 text-xs text-muted hover:border-sage-500 hover:text-sage-700">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted">{label}</p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}
