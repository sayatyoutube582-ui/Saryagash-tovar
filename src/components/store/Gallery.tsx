"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ImageOff, Rotate3d, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/format";
import { useT } from "@/lib/i18n/client";

/** Frames needed before the drag-to-rotate (360°) mode is offered. Upload them in rotation order. */
const SPIN_MIN_FRAMES = 12;
const MAX_TILT = 14; // degrees

const RM = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(RM); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

export function Gallery({ images, alt, noImage }: { images: string[]; alt: string; noImage: string }) {
  const { t } = useT();
  const [i, setI] = useState(0);
  const [spin, setSpin] = useState(false);
  const [zoom, setZoom] = useState(false);
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shine = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; frame: number; moved: boolean } | null>(null);
  const canSpin = images.length >= SPIN_MIN_FRAMES;

  // Preload frames so 360° rotation doesn't flicker.
  useEffect(() => {
    if (!spin) return;
    images.forEach((src) => { const im = new Image(); im.src = src; });
  }, [spin, images]);

  const resetTilt = useCallback(() => {
    if (card.current) card.current.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    if (shine.current) shine.current.style.opacity = "0";
  }, []);

  const tilt = (clientX: number, clientY: number) => {
    if (reduce || spin || !stage.current || !card.current) return;
    const r = stage.current.getBoundingClientRect();
    const px = (clientX - r.left) / r.width - 0.5;
    const py = (clientY - r.top) / r.height - 0.5;
    card.current.style.transform = `rotateX(${(-py * MAX_TILT).toFixed(2)}deg) rotateY(${(px * MAX_TILT).toFixed(2)}deg) scale(1.03)`;
    if (shine.current) {
      shine.current.style.opacity = "1";
      shine.current.style.background = `radial-gradient(circle at ${(px + 0.5) * 100}% ${(py + 0.5) * 100}%, rgba(255,255,255,.35), transparent 55%)`;
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, frame: i, moved: false };
    if (spin) (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (spin && drag.current && stage.current) {
      const w = stage.current.getBoundingClientRect().width;
      const dx = e.clientX - drag.current.x;
      if (Math.abs(dx) > 3) drag.current.moved = true;
      // one full turn per stage width of drag
      const step = Math.round((dx / w) * images.length);
      const n = images.length;
      setI((((drag.current.frame - step) % n) + n) % n);
      return;
    }
    tilt(e.clientX, e.clientY);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!spin && d && !d.moved) setZoom(true);
  };

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") setI((x) => (x + 1) % images.length);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [zoom, images.length]);

  if (!images.length) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-gradient-to-br from-sage-50 to-cream text-sage-300">
        <ImageOff className="h-14 w-14" />
        <span className="text-sm">{noImage}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={stage}
        className={cn("relative aspect-square select-none [perspective:1000px]", spin ? "cursor-ew-resize touch-none" : "cursor-zoom-in")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => { drag.current = null; resetTilt(); }}
      >
        <div
          ref={card}
          className="relative h-full w-full overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition-transform duration-200 ease-out [transform-style:preserve-3d] will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[i]} alt={alt} draggable={false} className="pointer-events-none h-full w-full object-cover" />
          <div ref={shine} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 flex gap-2">
          {canSpin && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={() => { setSpin((s) => !s); resetTilt(); }}
              className={cn("pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-soft", spin ? "bg-sage-700 text-white" : "bg-white/95 text-ink")}
              aria-pressed={spin}
            >
              <Rotate3d className="h-4 w-4" /> 360°
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs text-muted shadow-soft">
            {spin ? <><Rotate3d className="h-4 w-4" /> {t.product.galleryDrag}</> : <><ZoomIn className="h-4 w-4" /> {t.product.galleryZoom}</>}
          </span>
        </div>
      </div>

      {images.length > 1 && !spin && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(idx)}
              className={cn("h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition", idx === i ? "border-sage-600" : "border-transparent opacity-70 hover:opacity-100")}
              aria-label={`${alt} ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/85 p-4" onClick={() => setZoom(false)}>
          <button type="button" onClick={() => setZoom(false)} className="absolute right-4 top-4 rounded-full bg-white p-2 text-ink shadow-lift" aria-label={t.product.galleryClose}>
            <X className="h-5 w-5" />
          </button>
          <ZoomImage src={images[i]} alt={alt} />
        </div>
      )}
    </div>
  );
}

/** Click to toggle 2.5× zoom; while zoomed the view follows the pointer/finger. */
function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [z, setZ] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div
      className={cn("max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-white", z ? "cursor-zoom-out touch-none" : "cursor-zoom-in")}
      onClick={(e) => { e.stopPropagation(); move(e as unknown as React.PointerEvent<HTMLDivElement>); setZ((v) => !v); }}
      onPointerMove={(e) => z && move(e)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} className="block max-h-[90vh] max-w-[90vw] object-contain transition-transform duration-200" style={{ transform: z ? "scale(2.5)" : "none", transformOrigin: origin }} />
    </div>
  );
}
