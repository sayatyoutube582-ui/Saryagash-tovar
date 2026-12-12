import React from 'react';
import {Composition, Still} from 'remotion';
import {loadAllFonts} from './fonts';
import timeline from './timeline.json';
import {FPS, SCENE_COMPONENTS, TOIMarketAd, TOTAL_FRAMES} from './Video';
import {LogoMark, Wordmark} from './components/Logo';
import {C} from './theme';
import proTimeline from './pro/timeline.json';
import {PRO_FPS, PRO_FRAMES, PRO_SCENES, TOIMarketPro} from './pro/ProVideo';

loadAllFonts();

const W = timeline.width;
const H = timeline.height;

const LogoStill: React.FC = () => (
  <div style={{width: '100%', height: '100%', background: C.navy900, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 60}}>
    <LogoMark size={420} id="still" />
    <Wordmark fontSize={120} />
  </div>
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* Master: the full 43 s commercial */}
    <Composition id="TOIMarketAd" component={TOIMarketAd} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    {/* Each scene on its own, for quick iteration in Remotion Studio */}
    {timeline.scenes.map((s) => (
      <Composition key={s.id} id={s.id} component={SCENE_COMPONENTS[s.id]} durationInFrames={Math.round((s.end - s.start) * FPS)} fps={FPS} width={W} height={H} />
    ))}
    {/* Second ad: for wedding professionals (48 s) */}
    <Composition id="TOIMarketPro" component={TOIMarketPro} durationInFrames={PRO_FRAMES} fps={PRO_FPS} width={W} height={H} />
    {proTimeline.scenes.map((s) => (
      <Composition key={s.id} id={s.id} component={PRO_SCENES[s.id]} durationInFrames={Math.round((s.end - s.start) * PRO_FPS)} fps={PRO_FPS} width={W} height={H} />
    ))}
    {/* Logo master for export (PNG) */}
    <Still id="Logo" component={LogoStill} width={1080} height={1080} />
  </>
);
