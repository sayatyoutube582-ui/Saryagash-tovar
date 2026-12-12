import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {P1Problem, P2Hosts, P3Musicians, P4Team, P5Top, P6Final} from './scenes';
import {C} from '../theme';

export const PRO_FPS = timeline.fps;
export const PRO_FRAMES = Math.round(timeline.durationSeconds * PRO_FPS);

export const PRO_SCENES: Record<string, React.FC> = {P1: P1Problem, P2: P2Hosts, P3: P3Musicians, P4: P4Team, P5: P5Top, P6: P6Final};

const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = timeline.scenes.slice(1, 5).map((s) => Math.round(s.start * PRO_FPS));
  let o = 0;
  for (const c of cuts) {
    const d = f - c;
    if (d >= -3 && d <= 6) o = Math.max(o, d < 0 ? (d + 3) / 3 : 1 - d / 6);
  }
  if (o <= 0) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: o * 0.55, background: `radial-gradient(ellipse 80% 60% at 30% 40%, ${C.goldLight}, rgba(214,178,94,0.2) 55%, transparent 80%)`}} />;
};

/** TOI MARKET — ad for wedding professionals (48 s). */
export const TOIMarketPro: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.scenes.map((s) => {
      const Comp = PRO_SCENES[s.id];
      return (
        <Sequence key={s.id} from={Math.round(s.start * PRO_FPS)} durationInFrames={Math.round((s.end - s.start) * PRO_FPS)} name={`${s.id} ${s.name}`}>
          <Comp />
        </Sequence>
      );
    })}
    <CutFlash />
  </AbsoluteFill>
);
