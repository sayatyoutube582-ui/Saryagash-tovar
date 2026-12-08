"use client";
import { useState } from "react";
import { formatKZT } from "@/lib/format";

/**
 * Minimal SVG column chart: one baseline (supports negatives), <=24px bars with 4px rounded data-ends,
 * 2px gap between grouped bars, hairline solid grid, hover tooltip, legend for >= 2 series.
 * Palette validated with the dataviz validator: #1f7a45 / #d4a52c (gold < 3:1 contrast → table view provided).
 */
export type Series = { key: string; label: string; color: string };
export type Datum = { label: string; values: Record<string, number> };

function niceStep(range: number) {
  const raw = range / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}
const compact = (v: number) => {
  const a = Math.abs(v);
  if (a >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}M`;
  if (a >= 10_000) return `${Math.round(v / 1000)}K`;
  return v.toLocaleString("ru-RU");
};

export function BarChart({ series, data, height = 220, title }: { series: Series[]; data: Datum[]; height?: number; title: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const padL = 44, padR = 8, padT = 10, padB = 26;
  const all = data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0));
  const maxV = Math.max(0, ...all);
  const minV = Math.min(0, ...all);
  const step = niceStep(maxV - minV || 1);
  const top = Math.ceil(maxV / step) * step || step;
  const bottom = Math.floor(minV / step) * step;
  const ticks: number[] = [];
  for (let v = bottom; v <= top + 1e-9; v += step) ticks.push(v);
  const plotH = height - padT - padB;
  const y = (v: number) => padT + ((top - v) / (top - bottom)) * plotH;
  const band = (W - padL - padR) / Math.max(1, data.length);
  const gap = 2;
  const barW = Math.min(24, (band * 0.7 - gap * (series.length - 1)) / series.length);
  const groupW = barW * series.length + gap * (series.length - 1);
  const r = Math.min(4, barW / 2);

  const barPath = (x: number, v: number) => {
    const y0 = y(0), y1 = y(v);
    const h = Math.abs(y1 - y0);
    if (h < 0.5) return "";
    const rr = Math.min(r, h);
    if (v >= 0) return `M${x},${y0} V${y1 + rr} Q${x},${y1} ${x + rr},${y1} H${x + barW - rr} Q${x + barW},${y1} ${x + barW},${y1 + rr} V${y0} Z`;
    return `M${x},${y0} V${y1 - rr} Q${x},${y1} ${x + rr},${y1} H${x + barW - rr} Q${x + barW},${y1} ${x + barW},${y1 - rr} V${y0} Z`;
  };

  return (
    <figure className="relative">
      {series.length >= 2 && (
        <figcaption className="mb-2 flex flex-wrap gap-4 text-xs text-muted">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} /> {s.label}
            </span>
          ))}
        </figcaption>
      )}
      <svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full" role="img" aria-label={title} onMouseLeave={() => setHover(null)}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#c9d3cc" : "#eef1ed"} strokeWidth={1} />
            <text x={padL - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#5f6f66">{compact(v)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const gx = padL + band * i + (band - groupW) / 2;
          return (
            <g key={d.label}>
              {hover === i && <rect x={padL + band * i} y={padT} width={band} height={plotH} fill="#f3f8f3" />}
              {series.map((s, si) => (
                <path key={s.key} d={barPath(gx + si * (barW + gap), d.values[s.key] ?? 0)} fill={s.color} />
              ))}
              <text x={padL + band * i + band / 2} y={height - 8} textAnchor="middle" fontSize="10" fill="#5f6f66">{d.label}</text>
              {/* hit target larger than the marks */}
              <rect x={padL + band * i} y={padT} width={band} height={plotH + padB} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${d.label}: ${series.map((s) => `${s.label} ${formatKZT(d.values[s.key] ?? 0)}`).join(", ")}`} />
            </g>
          );
        })}
      </svg>
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute top-8 z-10 rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lift"
          style={{ left: `${Math.min(70, Math.max(0, ((padL + band * hover + band / 2) / W) * 100 - 10))}%` }}
        >
          <p className="mb-1 font-semibold text-ink">{data[hover].label}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center gap-1.5 text-ink">
              <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
              {s.label}: <b className="tabular-nums">{formatKZT(data[hover].values[s.key] ?? 0)}</b>
            </p>
          ))}
        </div>
      )}
    </figure>
  );
}

