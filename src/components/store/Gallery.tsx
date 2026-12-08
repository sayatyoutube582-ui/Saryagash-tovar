"use client";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/format";

export function Gallery({ images, alt, noImage }: { images: string[]; alt: string; noImage: string }) {
  const [i, setI] = useState(0);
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
      <div className="aspect-square overflow-hidden rounded-3xl border border-line bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={alt} className="h-full w-full object-cover" />
      </div>
      {images.length > 1 && (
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
    </div>
  );
}
