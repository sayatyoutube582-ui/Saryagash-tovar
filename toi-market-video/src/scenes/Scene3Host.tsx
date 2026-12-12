import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {easeInOut, easeOut, prog, rand} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, StudioBg, Vignette} from '../components/Fx';
import {ConceptNote, Headline} from '../components/Headline';
import {Phone, Tap} from '../components/Phone';
import {HostListScreen} from '../app/screens';
import {HostFigure} from '../characters/People';
import {Footage} from '../components/Footage';
import {FOOTAGE} from '../footage';

const TO_PHONE = 72; // 14.4 s
const TAP_CARD = 138; // 16.6 s
const TAP_BTN = 168; // 17.6 s

/** Wedding stage: spotlight, curtain glow, crowd heads in the foreground, confetti. */
export const Stage: React.FC<{f: number}> = ({f}) => {
  const dolly = prog(f, 0, 90, easeInOut);
  return (
    <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * dolly}) translateX(${-20 * dolly}px)`, transformOrigin: '540px 900px'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 50% at 50% 35%, #2b1d3c, #0b0816 75%)'}} />
      {/* back wall: arch + shanyrak motif */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: 'blur(2px)'}}>
        <path d="M 140 1300 L 140 620 C 140 380 940 380 940 620 L 940 1300 Z" fill="#1a1230" stroke={C.goldDeep} strokeWidth={6} opacity={0.9} />
        <path d="M 200 1300 L 200 640 C 200 450 880 450 880 640 L 880 1300" fill="none" stroke={C.gold} strokeWidth={2} opacity={0.5} />
        <g transform="translate(540 560)" opacity={0.55}>
          <circle r={120} fill="none" stroke={C.gold} strokeWidth={5} />
          {Array.from({length: 24}).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 130} y1={Math.sin(a) * 130} x2={Math.cos(a) * 190} y2={Math.sin(a) * 190} stroke={C.gold} strokeWidth={3} />;
          })}
          {[-40, 0, 40].map((o) => (
            <React.Fragment key={o}>
              <path d={`M -114 ${o} Q 0 ${o - 22} 114 ${o}`} stroke={C.gold} strokeWidth={5} fill="none" />
              <path d={`M ${o} -114 Q ${o + 22} 0 ${o} 114`} stroke={C.gold} strokeWidth={5} fill="none" />
            </React.Fragment>
          ))}
        </g>
      </svg>
      <Bokeh count={30} seed={31} minR={14} maxR={60} opacity={0.55} area={{x: 0, y: 300, w: 1080, h: 900}} drift={0.1} />
      {/* spotlight cone */}
      <div
        style={{
          position: 'absolute',
          left: 240,
          top: -100,
          width: 600,
          height: 1500,
          background: 'linear-gradient(180deg, rgba(255,236,190,0.0), rgba(255,236,190,0.22) 60%, rgba(255,236,190,0.05))',
          clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* stage floor */}
      <div style={{position: 'absolute', left: -100, right: -100, top: 1290, height: 700, background: 'linear-gradient(180deg, #2a1d2c, #07050c)'}} />
      <div style={{position: 'absolute', left: 290, top: 1250, width: 500, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,226,170,0.55), transparent 70%)'}} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform="translate(540 1320) scale(0.98)">
          <HostFigure gesture={f / 9} />
        </g>
        {/* crowd heads, out of focus */}
        <g style={{filter: 'blur(6px)'}} fill="#030208">
          {Array.from({length: 9}).map((_, i) => (
            <g key={i} transform={`translate(${i * 135 - 20 + rand(i) * 30} ${1780 + rand(i + 9) * 60})`}>
              <ellipse cx={0} cy={-120} rx={62} ry={76} />
              <path d="M -150 200 C -140 20 -80 -40 0 -40 C 80 -40 140 20 150 200 Z" />
            </g>
          ))}
        </g>
      </svg>
      <GoldParticles count={50} seed={33} speed={-0.8} opacity={0.8} />
    </AbsoluteFill>
  );
};

export const Scene3Host: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = prog(f, TO_PHONE - 8, TO_PHONE + 10, easeInOut);
  const phoneIn = prog(f, TO_PHONE - 6, TO_PHONE + 14, easeOut);
  const lf = f - TO_PHONE;
  const selectP = prog(f, TAP_CARD + 2, TAP_CARD + 12);
  const sheetP = prog(f, TAP_CARD + 8, TAP_CARD + 26, easeOut);
  const chosenP = prog(f, TAP_BTN + 4, TAP_BTN + 10);
  return (
    <AbsoluteFill style={{background: '#07050c'}}>
      {f < TO_PHONE + 12 && (
        <AbsoluteFill style={{transform: `scale(${1 + zoom * 1.4})`, transformOrigin: '540px 520px', filter: zoom > 0.02 ? `blur(${zoom * 16}px)` : undefined, opacity: 1 - zoom * 0.7}}>
          {FOOTAGE.s3_stage ? <Footage src={FOOTAGE.s3_stage} /> : <Stage f={f} />}
          <Vignette strength={0.8} />
        </AbsoluteFill>
      )}
      {f >= TO_PHONE - 6 && (
        <AbsoluteFill style={{opacity: phoneIn}}>
          <AbsoluteFill style={{opacity: zoom, background: 'transparent'}}>
            <StudioBg keyY={55} />
            <Bokeh count={16} seed={41} opacity={0.3} />
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 540 - 260, top: 540, transform: `scale(${1.5 - 0.5 * phoneIn}) translateY(${(1 - phoneIn) * 120}px)`, transformOrigin: '260px 300px'}}>
            <Phone width={520} glare={0.2 + lf / 300}>
              <HostListScreen f={lf} selected={1} selectP={selectP} sheetP={sheetP} chosenP={chosenP} />
              <Tap x={190} y={430} p={prog(f, TAP_CARD - 4, TAP_CARD + 12, (x) => x)} />
              <Tap x={285} y={782} p={prog(f, TAP_BTN - 4, TAP_BTN + 12, (x) => x)} />
            </Phone>
          </div>
          <GoldParticles count={24} seed={44} opacity={0.5 * chosenP + 0.2} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,28,0.85) 0%, rgba(5,10,28,0) 30%)'}} />
      <Headline lines={[{text: 'АСАБАНЫ'}, {text: 'ӨЗІҢІЗ ТАҢДАҢЫЗ!', gold: true}]} inAt={8} outAt={198} top={230} size={96} />
      <ConceptNote p={prog(f, TO_PHONE + 10, TO_PHONE + 30) * (1 - prog(f, 196, 206))} top={1700} />
      <Grain />
    </AbsoluteFill>
  );
};
