import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {rand} from '../lib/anim';

/** Soft out-of-focus light discs (cinematic depth of field). */
export const Bokeh: React.FC<{
  count?: number;
  seed?: number;
  colors?: string[];
  minR?: number;
  maxR?: number;
  drift?: number;
  opacity?: number;
  area?: {x: number; y: number; w: number; h: number};
  parallaxX?: number;
}> = ({count = 26, seed = 1, colors = [C.warm, C.goldLight, C.gold], minR = 18, maxR = 90, drift = 0.25, opacity = 0.55, area = {x: 0, y: 0, w: 1080, h: 1920}, parallaxX = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const r = minR + rand(seed * 100 + i) * (maxR - minR);
        const depth = r / maxR;
        const x = area.x + rand(seed * 200 + i) * area.w + Math.sin(frame / 60 + i) * 8 * drift * 4 + parallaxX * depth;
        const y = area.y + rand(seed * 300 + i) * area.h - frame * drift * depth;
        const col = colors[i % colors.length];
        const tw = 0.65 + 0.35 * Math.sin(frame / (18 + (i % 7) * 4) + i * 2);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${col} 0%, ${col} 38%, transparent 70%)`,
              opacity: opacity * tw * (0.35 + 0.65 * (1 - depth * 0.5)),
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Gold dust rising and twinkling. */
export const GoldParticles: React.FC<{count?: number; seed?: number; opacity?: number; speed?: number; y0?: number; y1?: number; start?: number}> = ({
  count = 60,
  seed = 7,
  opacity = 1,
  speed = 1,
  y0 = 0,
  y1 = 1920,
  start = 0,
}) => {
  const frame = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {Array.from({length: count}).map((_, i) => {
        const s = 1.5 + rand(seed + i * 3.1) * 4.5;
        const span = y1 - y0;
        const v = (0.6 + rand(seed + i * 7.7) * 1.6) * speed;
        const y = y1 - ((rand(seed + i * 5.3) * span + frame * v * 1.4) % span);
        const x = rand(seed + i * 9.1) * 1080 + Math.sin(frame / 40 + i) * 14;
        const tw = Math.max(0, Math.sin(frame / (6 + (i % 5) * 3) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: '#FFF1C4',
              boxShadow: `0 0 ${s * 3}px ${s}px rgba(243,219,154,0.65)`,
              opacity: 0.25 + 0.75 * tw,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Animated film grain from a pre-rendered noise tile. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const frame = useCurrentFrame();
  const ox = Math.floor(rand(frame * 1.7) * 256);
  const oy = Math.floor(rand(frame * 3.3) * 256);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: -ox,
          top: -oy,
          width: 1080 + 512,
          height: 1920 + 512,
          backgroundImage: `url(${staticFile('textures/grain.png')})`,
          backgroundSize: '256px 256px',
        }}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 85% 70% at 50% 48%, transparent 45%, rgba(2,5,16,${strength}) 100%)`,
    }}
  />
);

/** Diagonal light sweep across the frame. p: 0..1 */
export const LightSweep: React.FC<{p: number; opacity?: number; width?: number; angle?: number}> = ({p, opacity = 0.5, width = 340, angle = 18}) => {
  if (p <= 0 || p >= 1) return null;
  const x = -600 + p * 2300;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen'}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: -400,
          width,
          height: 2800,
          transform: `rotate(${angle}deg)`,
          background: `linear-gradient(90deg, transparent, rgba(255,236,190,${opacity}), transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Navy studio background with warm key light. */
export const StudioBg: React.FC<{keyX?: number; keyY?: number; warmth?: number}> = ({keyX = 50, keyY = 38, warmth = 1}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 45% at ${keyX}% ${keyY}%, rgba(58,74,140,${0.55 * warmth}) 0%, transparent 70%),
        radial-gradient(ellipse 60% 35% at 50% 100%, rgba(214,178,94,${0.16 * warmth}) 0%, transparent 70%),
        linear-gradient(180deg, ${C.navy900} 0%, ${C.navy950} 100%)`,
    }}
  />
);

/** Kazakh "qoshqar muyiz" (ram horn) ornament unit, drawn in a 100x60 box. */
export const RamHorn: React.FC<{size: number; color?: string; opacity?: number; strokeWidth?: number}> = ({size, color = C.gold, opacity = 1, strokeWidth = 3}) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 100 60" style={{opacity, overflow: 'visible'}}>
    <g fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
      <path d="M50 58 C50 40 46 28 34 22 C22 16 10 22 10 34 C10 44 20 48 27 43 C33 39 31 30 25 30" />
      <path d="M50 58 C50 40 54 28 66 22 C78 16 90 22 90 34 C90 44 80 48 73 43 C67 39 69 30 75 30" />
      <path d="M50 30 C50 18 46 10 40 4 M50 30 C50 18 54 10 60 4" />
    </g>
  </svg>
);

/** Horizontal ornament band built from mirrored ram horns. */
export const OrnamentBand: React.FC<{width: number; unit?: number; color?: string; opacity?: number}> = ({width, unit = 80, color = C.gold, opacity = 0.35}) => {
  const n = Math.ceil(width / unit) + 1;
  return (
    <div style={{display: 'flex', width, overflow: 'hidden', opacity}}>
      {Array.from({length: n}).map((_, i) => (
        <div key={i} style={{flex: 'none', transform: i % 2 ? 'scaleY(-1)' : undefined}}>
          <RamHorn size={unit} color={color} strokeWidth={2.4} />
        </div>
      ))}
    </div>
  );
};

