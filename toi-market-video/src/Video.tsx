import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {Scene1Problem} from './scenes/Scene1Problem';
import {Scene2Solution} from './scenes/Scene2Solution';
import {Scene3Host} from './scenes/Scene3Host';
import {Scene4Team} from './scenes/Scene4Team';
import {Scene5Top} from './scenes/Scene5Top';
import {Scene6Brand} from './scenes/Scene6Brand';
import {C} from './theme';

export const FPS = timeline.fps;
export const TOTAL_FRAMES = Math.round(timeline.durationSeconds * FPS);

export const SCENE_COMPONENTS: Record<string, React.FC> = {
  S1: Scene1Problem,
  S2: Scene2Solution,
  S3: Scene3Host,
  S4: Scene4Team,
  S5: Scene5Top,
  S6: Scene6Brand,
};

/** Short gold light-leak that masks each hard cut. */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const fl = timeline.scenes.slice(1, 5).map((s) => Math.round(s.start * FPS));
  let o = 0;
  for (const c of fl) {
    const d = f - c;
    if (d >= -3 && d <= 6) o = Math.max(o, d < 0 ? (d + 3) / 3 : 1 - d / 6);
  }
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: o * 0.55,
        background: `radial-gradient(ellipse 80% 60% at 70% 40%, ${C.goldLight}, rgba(214,178,94,0.2) 55%, transparent 80%)`,
      }}
    />
  );
};

export const TOIMarketAd: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.scenes.map((s) => {
      const Comp = SCENE_COMPONENTS[s.id];
      const from = Math.round(s.start * FPS);
      const dur = Math.round((s.end - s.start) * FPS);
      return (
        <Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.id} ${s.name}`}>
          <Comp />
        </Sequence>
      );
    })}
    <CutFlash />
  </AbsoluteFill>
);
