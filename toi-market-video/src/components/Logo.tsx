import React from 'react';
import {C, FONT} from '../theme';

/**
 * TOI MARKET temporary vector logo.
 * Emblem: a shanyrak (the crown of the Kazakh yurt, symbol of home and family)
 * with 24 uyk-poles radiating out, inside a thin gold ring.
 * Always scaled uniformly (single `size`), never stretched.
 * Editable master: public/brand/toi-market-logo.svg
 */

const RAYS = 24;

type MarkProps = {
  size: number;
  /** 0..1 draw-on progress for the lines */
  draw?: number;
  /** 0..1 fill-in of the solid parts */
  fill?: number;
  glow?: number;
  id?: string;
};

export const LogoMark: React.FC<MarkProps> = ({size, draw = 1, fill = 1, glow = 0, id = 'lm'}) => {
  const dash = (len: number) => ({strokeDasharray: len, strokeDashoffset: len * (1 - draw)});
  const ringLen = 2 * Math.PI * 46;
  const innerLen = 2 * Math.PI * 24;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{overflow: 'visible', display: 'block'}}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.goldLight} />
          <stop offset="0.45" stopColor={C.gold} />
          <stop offset="1" stopColor={C.goldDeep} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={C.goldLight} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.goldLight} stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle cx="60" cy="60" r="70" fill={`url(#${id}-glow)`} opacity={glow} />}
      <g fill="none" stroke={`url(#${id}-g)`} strokeLinecap="round">
        {/* outer ring */}
        <circle cx="60" cy="60" r="46" strokeWidth="2.2" style={dash(ringLen)} transform="rotate(-90 60 60)" />
        {/* uyk poles */}
        {Array.from({length: RAYS}).map((_, i) => {
          const a = (i / RAYS) * Math.PI * 2;
          const r1 = 28.5;
          const r2 = 41;
          const p = Math.min(1, Math.max(0, draw * 1.4 - (i / RAYS) * 0.4));
          return (
            <line
              key={i}
              x1={60 + Math.cos(a) * r1}
              y1={60 + Math.sin(a) * r1}
              x2={60 + Math.cos(a) * (r1 + (r2 - r1) * p)}
              y2={60 + Math.sin(a) * (r1 + (r2 - r1) * p)}
              strokeWidth={i % 2 === 0 ? 2.4 : 1.4}
            />
          );
        })}
        {/* shanyrak ring */}
        <circle cx="60" cy="60" r="24" strokeWidth="3.2" style={dash(innerLen)} transform="rotate(-90 60 60)" />
        {/* crossed kuldreush laths: 3 + 3 arched bars */}
        {[-9, 0, 9].map((o, i) => (
          <React.Fragment key={i}>
            <path d={`M ${60 - Math.sqrt(24 * 24 - o * o) + 0.5} ${60 + o} Q 60 ${60 + o - 5} ${60 + Math.sqrt(24 * 24 - o * o) - 0.5} ${60 + o}`} strokeWidth="2.4" style={dash(60)} />
            <path d={`M ${60 + o} ${60 - Math.sqrt(24 * 24 - o * o) + 0.5} Q ${60 + o + 5} 60 ${60 + o} ${60 + Math.sqrt(24 * 24 - o * o) - 0.5}`} strokeWidth="2.4" style={dash(60)} />
          </React.Fragment>
        ))}
      </g>
      {/* four small diamonds on the ring: celebration / compass of services */}
      <g fill={`url(#${id}-g)`} opacity={fill}>
        {[0, 90, 180, 270].map((deg) => (
          <rect key={deg} x="57" y="11" width="6" height="6" transform={`rotate(${deg} 60 60) rotate(45 60 14)`} />
        ))}
      </g>
    </svg>
  );
};

type WordProps = {
  fontSize: number;
  tracking?: number; // em
  color?: string;
  gradient?: boolean;
  sheen?: number; // 0..1 position of the light sweep
};

export const Wordmark: React.FC<WordProps> = ({fontSize, tracking = 0.16, gradient = true, sheen}) => {
  const bg =
    sheen === undefined
      ? `linear-gradient(180deg, ${C.goldLight} 0%, ${C.gold} 55%, ${C.goldDeep} 100%)`
      : `linear-gradient(105deg, ${C.goldDeep} 0%, ${C.gold} ${sheen * 100 - 18}%, #FFF6DA ${sheen * 100}%, ${C.gold} ${sheen * 100 + 18}%, ${C.goldDeep} 100%)`;
  return (
    <div
      style={{
        fontFamily: FONT.serif,
        fontWeight: 700,
        fontSize,
        lineHeight: 1,
        letterSpacing: `${tracking}em`,
        paddingLeft: `${tracking}em`, // optical centering for tracked caps
        whiteSpace: 'nowrap',
        ...(gradient
          ? {backgroundImage: bg, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}
          : {color: C.white}),
      }}
    >
      TOI MARKET
    </div>
  );
};

/** Compact app-icon version: emblem on navy rounded square. */
export const AppIcon: React.FC<{size: number}> = ({size}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: `linear-gradient(145deg, ${C.navy700}, ${C.navy950})`,
      border: `${Math.max(1, size * 0.02)}px solid ${C.line}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: `0 ${size * 0.08}px ${size * 0.3}px rgba(0,0,0,0.45)`,
    }}
  >
    <LogoMark size={size * 0.74} id={`ai${size}`} />
  </div>
);
