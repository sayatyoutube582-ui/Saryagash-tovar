import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {P1Problem, P2Hosts, P3Musicians, P4Team, P5Top, P6Final} from './scenes';
import {C} from '../theme';
import {easeIn, easeOut, prog, rand} from '../lib/anim';

export const PRO_FPS = timeline.fps;
export const PRO_FRAMES = Math.round(timeline.durationSeconds * PRO_FPS);

export const PRO_SCENES: Record<string, React.FC> = {P1: P1Problem, P2: P2Hosts, P3: P3Musicians, P4: P4Team, P5: P5Top, P6: P6Final};

const CUTS = timeline.scenes.slice(1).map((s) => Math.round(s.start * PRO_FPS));

/** Camera shake on every boom / impact / hit cue (amplitude in px). */
const SHAKES = timeline.sfx
  .filter((c) => ['boom', 'impact', 'hit'].includes(c.type))
  .map((c) => ({at: Math.round(c.t * PRO_FPS), amp: c.type === 'hit' ? 7 : 18}));

/** Beat pulse while the groove plays (P2–P5). */
const BEAT_F = (60 / timeline.music.bpm) * PRO_FPS;
const GROOVE_F = Math.ceil(timeline.scenes[1].start / (60 / timeline.music.bpm)) * BEAT_F;
const GROOVE_END_F = (timeline.scenes[5].start - 2) * PRO_FPS;

const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  let x = 0;
  let y = 0;
  let r = 0;
  for (const s of SHAKES) {
    const d = f - s.at;
    if (d < 0 || d > 16) continue;
    const a = s.amp * Math.exp(-d / 4);
    x += (rand(f * 3.1 + s.at) - 0.5) * 2 * a;
    y += (rand(f * 7.7 + s.at) - 0.5) * 2 * a;
    r += (rand(f * 1.3 + s.at) - 0.5) * 0.05 * a;
  }
  let pulse = 0;
  if (f >= GROOVE_F && f < GROOVE_END_F) {
    const ph = ((f - GROOVE_F) % BEAT_F) / BEAT_F;
    pulse = 0.008 * Math.exp(-ph * 6);
  }
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${1.03 + pulse})`}}>{children}</AbsoluteFill>;
};

/** Zoom-through: the outgoing scene pushes in and smears, the incoming one lands from a punch-in. */
const SceneTransition: React.FC<{duration: number; first: boolean; last: boolean; children: React.ReactNode}> = ({duration, first, last, children}) => {
  const f = useCurrentFrame();
  const IN = first ? 4 : 8;
  const OUT = 6;
  const pin = first ? 1 : prog(f, 0, IN, easeOut);
  const pout = last ? 0 : prog(f, duration - OUT, duration, easeIn);
  const scale = (1 + 0.2 * (1 - pin)) * (1 + 0.14 * pout);
  const blur = 22 * (1 - pin) + 18 * pout;
  const bright = 1 + 0.5 * (1 - pin) + 0.35 * pout;
  return (
    <AbsoluteFill
      style={{
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        filter: blur > 0.3 ? `blur(${blur}px) brightness(${bright})` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Gold anamorphic light leak sweeping across each cut. */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  let sweep = 0;
  for (const c of CUTS) {
    const d = f - c;
    if (d >= -5 && d <= 9) {
      const v = d < 0 ? (d + 5) / 5 : 1 - d / 9;
      if (v > o) {
        o = v;
        sweep = (d + 5) / 14;
      }
    }
  }
  if (o <= 0) return null;
  const cx = -10 + sweep * 120;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <AbsoluteFill style={{opacity: o * 0.6, background: `radial-gradient(ellipse 70% 55% at ${cx}% 45%, ${C.goldLight}, rgba(214,178,94,0.25) 50%, transparent 78%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 860 + (sweep - 0.5) * 140, height: 10, opacity: o, background: `linear-gradient(90deg, transparent, rgba(255,236,190,0.0) ${cx - 40}%, #FFF3D2 ${cx}%, rgba(255,236,190,0.0) ${cx + 40}%, transparent)`, filter: 'blur(4px)'}} />
    </AbsoluteFill>
  );
};

/** TOI MARKET — ad for wedding professionals (48 s). */
export const TOIMarketPro: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Camera>
      {timeline.scenes.map((s, i) => {
        const Comp = PRO_SCENES[s.id];
        const duration = Math.round((s.end - s.start) * PRO_FPS);
        return (
          <Sequence key={s.id} from={Math.round(s.start * PRO_FPS)} durationInFrames={duration} name={`${s.id} ${s.name}`}>
            <SceneTransition duration={duration} first={i === 0} last={i === timeline.scenes.length - 1}>
              <Comp />
            </SceneTransition>
          </Sequence>
        );
      })}
    </Camera>
    <CutFlash />
  </AbsoluteFill>
);
