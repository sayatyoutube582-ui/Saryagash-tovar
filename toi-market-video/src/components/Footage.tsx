import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';

/** Live-action slot with the brand grade (navy shadows, warm highlights). */
export const Footage: React.FC<{src: string; until?: number; blur?: number}> = ({src, until, blur = 0}) => {
  const f = useCurrentFrame();
  if (until !== undefined && f > until + 4) return null;
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `saturate(0.85) contrast(1.08)${blur ? ` blur(${blur}px)` : ''}`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,17,40,0.35), rgba(10,17,40,0.15) 40%, rgba(10,17,40,0.55))', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(255,184,102,0.18), transparent 60%)', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
