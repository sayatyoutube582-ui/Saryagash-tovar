import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, GOLD_GRADIENT} from '../theme';
import {easeIn, easeOut, prog, spr} from '../lib/anim';

type Line = {text: string; gold?: boolean; size?: number};

/**
 * Kinetic headline: each word rises out of a mask with a short stagger,
 * gold words carry a moving metallic gradient, a thin gold rule draws underneath.
 * Times are local frames of the parent Sequence.
 */
export const Headline: React.FC<{
  lines: Line[];
  inAt?: number;
  outAt?: number;
  top?: number;
  size?: number;
  align?: 'center' | 'left';
  rule?: boolean;
  stagger?: number;
  shadow?: boolean;
  /** Words hit the screen from a large scale instead of rising out of a mask. */
  slam?: boolean;
}> = ({lines, inAt = 0, outAt = 9999, top = 250, size = 92, align = 'center', rule = true, stagger = 3, shadow = true, slam = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = prog(frame, outAt, outAt + 10, easeIn);
  let wordIndex = 0;
  const totalWords = lines.reduce((n, l) => n + l.text.split(' ').length, 0);
  const ruleP = prog(frame, inAt + 6 + totalWords * stagger, inAt + 24 + totalWords * stagger);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 60,
        right: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        opacity: 1 - out,
        transform: `translateY(${-30 * out}px)`,
        filter: out > 0 ? `blur(${out * 8}px)` : undefined,
      }}
    >
      {lines.map((line, li) => {
        const fs = line.size ?? size;
        return (
          <div key={li} style={{display: 'flex', flexWrap: 'nowrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: fs * 0.24}}>
            {line.text.split(' ').map((w) => {
              const i = wordIndex++;
              const s = spr(frame, fps, inAt + i * stagger, 16, 0.7);
              const blur = (1 - prog(frame, inAt + i * stagger, inAt + i * stagger + (slam ? 5 : 10))) * 10;
              return (
                <div key={i} style={{overflow: slam ? 'visible' : 'hidden', paddingBottom: fs * 0.12, marginBottom: -fs * 0.1, opacity: slam ? Math.min(1, prog(frame, inAt + i * stagger, inAt + i * stagger + 3)) : 1}}>
                  <div
                    style={{
                      fontFamily: FONT.display,
                      fontWeight: 900,
                      fontSize: fs,
                      lineHeight: 1.08,
                      letterSpacing: '-0.012em',
                      whiteSpace: 'nowrap',
                      transform: slam ? `scale(${1 + 0.7 * (1 - prog(frame, inAt + i * stagger, inAt + i * stagger + 6, easeOut)) - 0.04 * Math.sin(Math.PI * prog(frame, inAt + i * stagger + 6, inAt + i * stagger + 12))})` : `translateY(${(1 - s) * 110}%)`,
                      filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
                      ...(line.gold
                        ? {
                            backgroundImage: GOLD_GRADIENT,
                            backgroundSize: '220% 100%',
                            backgroundPosition: `${(frame * 1.2) % 220}% 0`,
                            WebkitBackgroundClip: 'text',
                            backgroundClip: 'text',
                            color: 'transparent',
                            filter: shadow ? 'drop-shadow(0 6px 18px rgba(0,0,0,0.55))' : undefined,
                          }
                        : {color: C.white, textShadow: shadow ? '0 6px 28px rgba(0,0,0,0.6)' : undefined}),
                    }}
                  >
                    {w}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      {rule && (
        <div style={{marginTop: 22, height: 3, width: 220 * ruleP, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: 0.9}} />
      )}
    </div>
  );
};

/** Small uppercase label with gold hairlines, e.g. scene kicker. */
export const Kicker: React.FC<{text: string; top: number; p: number}> = ({text, top, p}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: p}}>
    <div style={{height: 1.5, width: 70 * p, background: C.gold}} />
    <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 26, letterSpacing: '0.32em', color: C.goldLight}}>{text}</div>
    <div style={{height: 1.5, width: 70 * p, background: C.gold}} />
  </div>
);

/** Honest micro-caption shown with app mockups. */
export const ConceptNote: React.FC<{p: number; top?: number; text?: string}> = ({p, top = 1560, text = 'Қосымша әзірленуде · интерфейс үлгісі'}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontFamily: FONT.sans,
      fontWeight: 500,
      fontSize: 24,
      letterSpacing: '0.04em',
      color: C.muted,
      opacity: p * 0.85,
    }}
  >
    {text}
  </div>
);

export const fadeOutEase = easeOut;
