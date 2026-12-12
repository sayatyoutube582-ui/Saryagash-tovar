import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {easeInOut, easeOut, prog, rand, spr} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, LightSweep, OrnamentBand, Vignette} from '../components/Fx';
import {LogoMark, Wordmark} from '../components/Logo';
import {Footage} from '../components/Footage';
import {FOOTAGE} from '../footage';

const TAGLINE_AT = 108; // 38.6 s
const BADGE_AT = 156; // 40.2 s
const END_AT = 198; // clean end composition

/** Soft-focus wedding celebration: chandeliers, a shanyrak dome, dancing guests. */
const Celebration: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{transform: `scale(${1.08 - 0.05 * prog(f, 0, 240, easeInOut)})`}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 30%, #3a2440, #120b1c 60%, #06040b)'}} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: 'blur(5px)'}}>
      {/* dome */}
      <path d="M -40 900 C 100 200 980 200 1120 900" fill="none" stroke={C.goldDeep} strokeWidth={10} opacity={0.6} />
      {Array.from({length: 13}).map((_, i) => {
        const x = -40 + i * 96.6;
        return <path key={i} d={`M ${x} 900 Q ${(x + 540) / 2} 420 540 330`} stroke={C.goldDeep} strokeWidth={4} fill="none" opacity={0.35} />;
      })}
      <circle cx={540} cy={330} r={90} fill="none" stroke={C.gold} strokeWidth={8} opacity={0.6} />
      {/* chandeliers */}
      {[260, 540, 820].map((x, k) => (
        <g key={x} transform={`translate(${x} ${k === 1 ? 250 : 330})`} opacity={0.7}>
          {Array.from({length: 9}).map((_, i) => (
            <circle key={i} cx={Math.cos((i / 9) * Math.PI * 2) * 70} cy={Math.sin((i / 9) * Math.PI * 2) * 18} r={10} fill="#FFE2A8" />
          ))}
          <ellipse rx={110} ry={40} fill="rgba(255,210,140,0.25)" />
        </g>
      ))}
      {/* guests dancing */}
      {Array.from({length: 11}).map((_, i) => {
        const x = 40 + i * 100 + rand(i) * 30;
        const bob = Math.sin(f / 8 + i) * 10;
        const h = 1.0 + rand(i + 3) * 0.25;
        return (
          <g key={i} transform={`translate(${x} ${1560 + bob}) scale(${h * 0.5})`} fill="#06040a">
            <ellipse cx={0} cy={-560} rx={52} ry={64} />
            <path d="M -110 -480 C -120 -300 -100 -100 -110 0 L 110 0 C 100 -100 120 -300 110 -480 C 60 -520 -60 -520 -110 -480 Z" />
            <path d={`M -100 -470 L ${-200} ${-640 + Math.sin(f / 6 + i) * 60}`} stroke="#06040a" strokeWidth={44} strokeLinecap="round" />
            <path d={`M 100 -470 L ${200} ${-640 + Math.cos(f / 6 + i) * 60}`} stroke="#06040a" strokeWidth={44} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
    <Bokeh count={40} seed={101} minR={16} maxR={90} opacity={0.55} drift={0.12} />
  </AbsoluteFill>
);

export const Scene6Brand: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flash = 1 - prog(f, 0, 12, easeOut);
  const draw = prog(f, 4, 52, easeInOut);
  const markS = spr(f, fps, 2, 16, 1);
  const wordP = prog(f, 30, 62, easeOut);
  const tagP = prog(f, TAGLINE_AT, TAGLINE_AT + 18, easeOut);
  const tagOut = prog(f, END_AT, END_AT + 14, easeInOut);
  const badgeS = spr(f, fps, BADGE_AT, 11, 0.7);
  const endP = prog(f, END_AT, END_AT + 22, easeInOut);
  const bgDim = 0.55 + 0.3 * endP;
  return (
    <AbsoluteFill style={{background: '#05040a'}}>
      {FOOTAGE.s6_celebration ? <Footage src={FOOTAGE.s6_celebration} blur={6} /> : <Celebration f={f} />}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 46%, rgba(10,17,40,${bgDim * 0.7}), rgba(5,8,20,${bgDim + 0.1}) 80%)`}} />
      {/* ornament bands */}
      <div style={{position: 'absolute', top: 300, left: 0, opacity: prog(f, 20, 50)}}>
        <OrnamentBand width={1080} unit={70} opacity={0.28} />
      </div>
      <div style={{position: 'absolute', top: 1560, left: 0, opacity: prog(f, 20, 50), transform: 'scaleY(-1)'}}>
        <OrnamentBand width={1080} unit={70} opacity={0.28} />
      </div>
      <GoldParticles count={80} seed={103} opacity={0.9} speed={0.8} />
      {/* logo group */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${endP * 110}px)`}}>
        <div style={{position: 'absolute', left: 540 - 160, top: 560, transform: `scale(${0.6 + 0.4 * markS})`}}>
          <LogoMark size={320} draw={draw} fill={prog(f, 40, 60)} glow={0.5 + 0.5 * flash + 0.2 * Math.sin(f / 15)} id="hero" />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center', opacity: wordP, filter: wordP < 1 ? `blur(${(1 - wordP) * 10}px)` : undefined}}>
          <Wordmark fontSize={112} tracking={0.16 + (1 - wordP) * 0.4} sheen={prog(f, 60, 100)} />
        </div>
        <div style={{position: 'absolute', left: 540 - 200 * wordP, width: 400 * wordP, top: 1080, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`}} />
      </div>
      {/* tagline */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: tagP * (1 - tagOut), transform: `translateY(${(1 - tagP) * 30}px)`}}>
        {['САРЫАҒАШ АУДАНЫНЫҢ', 'ТОЙ ҚЫЗМЕТТЕРІ'].map((l) => (
          <div key={l} style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 58, color: C.white, letterSpacing: '0.01em', textShadow: '0 4px 24px rgba(0,0,0,0.7)'}}>
            {l}
          </div>
        ))}
        <div
          style={{
            fontFamily: FONT.display,
            fontWeight: 900,
            fontSize: 64,
            backgroundImage: `linear-gradient(180deg, ${C.goldLight}, ${C.gold})`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.7))',
          }}
        >
          БІР ПЛАТФОРМАДА!
        </div>
      </div>
      {/* coming soon badge */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1400 - endP * 100, display: 'flex', justifyContent: 'center', opacity: Math.min(1, badgeS * 1.5)}}>
        <div
          style={{
            transform: `scale(${badgeS})`,
            padding: '22px 64px',
            borderRadius: 999,
            background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 55%, ${C.goldDeep})`,
            boxShadow: `0 0 ${60 + 20 * Math.sin(f / 8)}px rgba(243,219,154,0.45)`,
            fontFamily: FONT.display,
            fontWeight: 900,
            fontSize: 60,
            letterSpacing: '0.14em',
            paddingLeft: 'calc(64px + 0.14em)',
            color: C.navy900,
          }}
        >
          ЖАҚЫНДА!
        </div>
      </div>
      <LightSweep p={prog(f, 36, 72)} opacity={0.4} width={260} />
      <AbsoluteFill style={{background: '#FFF4D6', opacity: flash * 0.6}} />
      <Vignette strength={0.7} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
