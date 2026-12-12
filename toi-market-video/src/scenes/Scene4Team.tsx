import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {easeInOut, easeOut, prog} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, StudioBg, Vignette} from '../components/Fx';
import {ConceptNote, Headline} from '../components/Headline';
import {Phone, Tap} from '../components/Phone';
import {TeamScreen} from '../app/screens';
import {BayanPlayer, DJFigure, DombraPlayer, HostWithPhone, SingerFigure} from '../characters/People';
import {Footage} from '../components/Footage';
import {FOOTAGE} from '../footage';

const PANEL_AT = [27, 54, 81, 108]; // 19.9 / 20.8 / 21.7 / 22.6 s
const GRID_AT = 132; // 23.4 s
const PHONE_AT = 144;
const TAB_TAP = 177; // 24.9 s
const ACCEPT = [189, 198, 207, 216];

export type PanelDef = {
  label: string;
  bg: string;
  rim: string;
  footage: string | null;
  draw: (f: number) => React.ReactNode;
};

export const PANELS: PanelDef[] = [
  {label: 'БАЯНШЫ', bg: '#3a1420', rim: C.warm, footage: FOOTAGE.s4_bayan, draw: (f) => <BayanPlayer breath={f / 8} rim={C.warm} />},
  {label: 'ДОМБЫРАШЫ', bg: '#2e2412', rim: C.goldLight, footage: FOOTAGE.s4_dombra, draw: (f) => <DombraPlayer strum={f * 1.3} rim={C.goldLight} />},
  {label: 'ӘНШІ', bg: '#3b1636', rim: '#FFC6A8', footage: FOOTAGE.s4_singer, draw: (f) => <SingerFigure sway={f / 12} rim="#FFC6A8" />},
  {label: 'DJ', bg: '#12234a', rim: '#9EC0FF', footage: FOOTAGE.s4_dj, draw: (f) => <DJFigure beat={f / 5} rim="#9EC0FF" />},
];

/** One cinematic musician shot (1080x1920 space). */
export const Panel: React.FC<{def: PanelDef; f: number; i: number}> = ({def, f, i}) => {
  const push = prog(f, 0, 60, easeInOut);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#05040a'}}>
      {def.footage ? (
        <Footage src={def.footage} />
      ) : (
        <AbsoluteFill style={{transform: `scale(${1.04 + push * 0.06})`, transformOrigin: '540px 1100px'}}>
          <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at ${i % 2 ? 62 : 38}% 42%, ${def.bg}, #05040a 75%)`}} />
          <Bokeh count={20} seed={50 + i} minR={18} maxR={70} opacity={0.45} colors={[def.rim, C.goldLight]} area={{x: 0, y: 400, w: 1080, h: 1000}} drift={0.1} />
          <div style={{position: 'absolute', left: i % 2 ? 300 : 120, top: -200, width: 660, height: 1800, background: `linear-gradient(180deg, transparent, ${def.rim}33 60%, transparent)`, clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen'}} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <ellipse cx={540} cy={1640} rx={380} ry={60} fill={def.rim} opacity={0.18} />
            <g transform={`translate(${540 + (i === 1 ? -60 : 0)} 1640) scale(1.12)`}>{def.draw(f)}</g>
          </svg>
          <GoldParticles count={20} seed={60 + i} opacity={0.6} />
        </AbsoluteFill>
      )}
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

export const PanelLabel: React.FC<{text: string; p: number}> = ({text, p}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 1380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: p}}>
    <div style={{height: 2, width: 120 * p, background: C.gold}} />
    <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 64, letterSpacing: '0.24em', paddingLeft: '0.24em', color: C.white, textShadow: '0 6px 30px rgba(0,0,0,0.7)', transform: `translateY(${(1 - p) * 20}px)`}}>{text}</div>
  </div>
);

export const Scene4Team: React.FC = () => {
  const f = useCurrentFrame();
  const gridP = prog(f, GRID_AT - 6, GRID_AT + 6, easeInOut);
  const phoneP = prog(f, PHONE_AT - 6, PHONE_AT + 14, easeOut);
  const gridOut = prog(f, PHONE_AT - 8, PHONE_AT + 6, easeInOut);
  const accepted = ACCEPT.map((t, i) => (f >= t ? i : -1)).filter((i) => i >= 0);
  const current = PANEL_AT.reduce((acc, t, i) => (f >= t ? i : acc), -1);
  return (
    <AbsoluteFill style={{background: C.navy950}}>
      {/* intro: host organising the team with four empty slots */}
      {f < PANEL_AT[0] + 4 && (
        <AbsoluteFill>
          <StudioBg keyY={50} />
          <Bokeh count={14} seed={70} opacity={0.3} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(540 1600) scale(${1.02 + 0.04 * prog(f, 0, 30)})`}>
              <HostWithPhone />
            </g>
            {[
              [230, 760],
              [850, 760],
              [190, 1120],
              [890, 1120],
            ].map(([x, y], i) => {
              const p = prog(f, 4 + i * 4, 14 + i * 4);
              return (
                <g key={i} opacity={p} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
                  <circle r={74} fill="rgba(10,17,40,0.75)" stroke={C.gold} strokeWidth={3} strokeDasharray="10 9" transform={`rotate(${f * 2})`} />
                  <text textAnchor="middle" y={22} fontFamily="Inter Display" fontWeight={900} fontSize={64} fill={C.goldLight}>
                    +
                  </text>
                </g>
              );
            })}
          </svg>
          <Vignette />
        </AbsoluteFill>
      )}
      {/* musician panels: hard cuts with a push + label */}
      {current >= 0 && f < GRID_AT - 6 && (
        <AbsoluteFill style={{transform: `scale(${1.08 - 0.08 * prog(f, PANEL_AT[current], PANEL_AT[current] + 8, easeOut)})`}}>
          <Panel def={PANELS[current]} f={f - PANEL_AT[current]} i={current} />
          <PanelLabel text={PANELS[current].label} p={prog(f, PANEL_AT[current] + 3, PANEL_AT[current] + 13)} />
        </AbsoluteFill>
      )}
      {/* 2x2 grid of the full team */}
      {f >= GRID_AT - 6 && gridOut < 1 && (
        <AbsoluteFill style={{opacity: 1 - gridOut, transform: `scale(${1 - 0.3 * gridOut})`}}>
          {PANELS.map((def, i) => {
            const g = gridP;
            const col = i % 2;
            const row = Math.floor(i / 2);
            const L = g * (30 + col * 520);
            const T = g * (520 + row * 580);
            const W = 1080 + (500 - 1080) * g;
            const H = 1920 + (560 - 1920) * g;
            const sc = 1 - 0.5 * g;
            return (
              <div key={i} style={{position: 'absolute', left: L, top: T, width: W, height: H, borderRadius: 36 * g, overflow: 'hidden', border: `3px solid rgba(214,178,94,${g})`, opacity: i === 3 ? 1 : g, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
                <div style={{position: 'absolute', left: -20 * g, top: -300 * g, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0'}}>
                  <Panel def={def} f={f - GRID_AT + 30} i={i} />
                  <PanelLabel text={def.label} p={1} />
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}
      {/* host's app: order, applications, team accepted */}
      {f >= PHONE_AT - 6 && (
        <AbsoluteFill style={{opacity: phoneP}}>
          <StudioBg keyY={55} />
          <Bokeh count={16} seed={77} opacity={0.3} />
          <div style={{position: 'absolute', left: 540 - 260, top: 540, transform: `scale(${1.3 - 0.3 * phoneP}) translateY(${(1 - phoneP) * 160}px)`, transformOrigin: '260px 400px'}}>
            <Phone width={520} glare={0.3 + (f - PHONE_AT) / 300}>
              <TeamScreen f={f - PHONE_AT} tab={2} tabP={prog(f, TAB_TAP + 2, TAB_TAP + 12, easeInOut)} accepted={accepted} />
              <Tap x={318} y={134} p={prog(f, TAB_TAP - 4, TAB_TAP + 12, (x) => x)} />
            </Phone>
          </div>
          <GoldParticles count={24} seed={78} opacity={0.2 + 0.15 * accepted.length} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,28,0.85) 0%, rgba(5,10,28,0) 30%)'}} />
      <Headline lines={[{text: 'КОМАНДАҢЫЗДЫ'}, {text: 'БІР ЖЕРДЕН ЖИНАҢЫЗ!', gold: true, size: 76}]} inAt={6} outAt={230} top={230} size={92} />
      <ConceptNote p={prog(f, PHONE_AT + 10, PHONE_AT + 30) * (1 - prog(f, 228, 238))} top={1700} />
      <Grain />
    </AbsoluteFill>
  );
};
