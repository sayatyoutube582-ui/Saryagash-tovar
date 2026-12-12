import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Send} from 'lucide-react';
import {C, FONT, GOLD_GRADIENT} from '../theme';
import {easeIn, easeInOut, easeOut, prog, rand, spr} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, LightSweep, OrnamentBand, StudioBg, Vignette} from '../components/Fx';
import {ConceptNote, Headline} from '../components/Headline';
import {Phone, Tap} from '../components/Phone';
import {LogoMark, Wordmark} from '../components/Logo';
import {HostWithPhone, SeatedBust} from '../characters/People';
import {Stage} from '../scenes/Scene3Host';
import {Panel, PanelLabel, PANELS} from '../scenes/Scene4Team';
import {Scene5Top} from '../scenes/Scene5Top';
import {TeamScreen} from '../app/screens';
import {Portrait} from '../app/ui';
import {EmptyCalendarScreen, InviteScreen, OrdersScreen, ProfilesScreen} from './screens';

const TopShade = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,28,0.85) 0%, rgba(5,10,28,0) 30%)'}} />;

// =================================================================== P1 — empty banquet hall
const Table: React.FC<{x: number; y: number; s: number; tint?: number}> = ({x, y, s, tint = 0.6}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={tint}>
    {[-1, 1].map((side) => (
      <g key={side} transform={`translate(${side * 150} -40)`}>
        <rect x={-34} y={-90} width={68} height={150} rx={22} fill="#D9D4C8" />
        <path d={`M -30 -20 Q 0 -6 30 -20`} stroke={C.gold} strokeWidth={8} fill="none" />
        <circle cx={0} cy={-14} r={8} fill={C.gold} />
      </g>
    ))}
    <rect x={-40} y={-140} width={80} height={110} rx={24} fill="#CFC9BC" />
    <path d="M -130 0 L -140 120 L 140 120 L 130 0 Z" fill="#E8E3D8" />
    <ellipse cx={0} cy={0} rx={132} ry={34} fill="#F3EFE6" />
    <ellipse cx={0} cy={-6} rx={26} ry={9} fill={C.gold} opacity={0.8} />
    <rect x={-3} y={-60} width={6} height={54} fill={C.goldDeep} />
    <circle cx={0} cy={-66} r={14} fill="#E7C9A0" opacity={0.7} />
  </g>
);

const BanquetHall: React.FC<{f: number; push: number}> = ({f, push}) => (
  <AbsoluteFill style={{transform: `scale(${1.02 + 0.12 * push})`, transformOrigin: '600px 1350px'}}>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0B1330 0%, #121A3A 45%, #080C1E 100%)'}} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      {/* arches */}
      {[90, 390, 690].map((x) => (
        <path key={x} d={`M ${x} 1150 L ${x} 620 C ${x} 470 ${x + 300} 470 ${x + 300} 620 L ${x + 300} 1150`} fill="rgba(20,30,70,0.6)" stroke={C.goldDeep} strokeWidth={4} opacity={0.6} />
      ))}
      {/* unlit chandeliers */}
      {[240, 540, 840].map((x, k) => (
        <g key={x} transform={`translate(${x} ${380 + (k % 2) * 40})`} opacity={0.5}>
          <line x1={0} y1={-380} x2={0} y2={-30} stroke="#2a2f45" strokeWidth={3} />
          <ellipse rx={90} ry={22} fill="none" stroke={C.goldDeep} strokeWidth={4} />
          {Array.from({length: 8}).map((_, i) => (
            <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 86} cy={Math.sin((i / 8) * Math.PI * 2) * 20} r={6} fill="#8d7a55" />
          ))}
        </g>
      ))}
      {/* stage at the back, dark */}
      <rect x={250} y={1040} width={580} height={110} fill="#0d1230" stroke={C.goldDeep} strokeWidth={3} opacity={0.7} />
      <rect x={-20} y={1150} width={1120} height={800} fill="#070a18" />
      {/* rows of empty tables */}
      {[160, 540, 920].map((x) => (
        <Table key={`b${x}`} x={x} y={1210} s={0.42} tint={0.35} />
      ))}
      {[40, 330, 750, 1040].map((x) => (
        <Table key={`m${x}`} x={x} y={1330} s={0.62} tint={0.5} />
      ))}
      {/* floor reflection under the lamp */}
      <ellipse cx={600} cy={1700} rx={420} ry={90} fill="rgba(255,200,120,0.10)" />
    </svg>
    {/* pendant lamp over the host's table */}
    <div style={{position: 'absolute', left: 598, top: 0, width: 3, height: 900, background: '#05070f'}} />
    <div style={{position: 'absolute', left: 560, top: 890, width: 80, height: 36, borderRadius: '40px 40px 6px 6px', background: '#2a1a10', boxShadow: '0 40px 200px 90px rgba(255,180,100,0.28)'}} />
    <div style={{position: 'absolute', left: 580, top: 920, width: 40, height: 14, borderRadius: '50%', background: '#FFE2A8', boxShadow: '0 0 40px 18px rgba(255,200,120,0.75)'}} />
    <Bokeh count={10} seed={201} minR={10} maxR={36} opacity={0.25} area={{x: 0, y: 300, w: 1080, h: 700}} drift={0.05} />
    {/* host seated at the front table */}
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="p1glow">
          <stop offset="0" stopColor="#CFE0FF" stopOpacity={0.45 + 0.1 * Math.sin(f / 10)} />
          <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={600} cy={1240} r={240} fill="url(#p1glow)" />
      <g transform="translate(600 1660) scale(0.98)">
        <SeatedBust
          tilt={18}
          armL={[[-112, -700], [-170, -540], [-50, -560]]}
          armR={[[112, -700], [170, -540], [40, -560]]}
          rim={C.warm}
          details={
            <>
              <path d="M -26 -748 L 0 -690 L 26 -748 Z" fill="#E9E2D0" />
              <path d="M -6 -740 L 0 -640 L 6 -740 Z" fill={C.goldDeep} />
              <g transform="rotate(-8 -5 -600)">
                <rect x={-48} y={-660} width={86} height={140} rx={14} fill="#0c0d14" />
                <rect x={-43} y={-655} width={76} height={130} rx={11} fill="#BFD3FF" opacity={0.6} />
              </g>
            </>
          }
        />
      </g>
      {/* the front table: white cloth, his table */}
      <path d="M 120 1560 L 80 1920 L 1080 1920 L 1080 1560 Z" fill="#E9E4D9" />
      <ellipse cx={600} cy={1560} rx={520} ry={70} fill="#F5F1E8" />
      <ellipse cx={600} cy={1560} rx={520} ry={70} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.5} />
      <g transform="translate(830 1540)">
        <path d="M -30 -20 L 30 -20 C 26 6 16 12 0 12 C -16 12 -26 6 -30 -20 Z" fill="#fff" stroke={C.gold} strokeWidth={3} />
      </g>
      <g transform="translate(330 1550)">
        <rect x={-6} y={-120} width={12} height={110} fill="#d8cfbf" />
        <ellipse cx={0} cy={-130} rx={40} ry={12} fill="none" stroke="#d8cfbf" strokeWidth={6} />
      </g>
    </svg>
    <Vignette strength={0.85} />
  </AbsoluteFill>
);

const P1_CUT = 104;

export const P1Problem: React.FC = () => {
  const f = useCurrentFrame();
  const push = prog(f, 0, P1_CUT, easeInOut);
  const zoom = prog(f, P1_CUT - 10, P1_CUT + 2, easeIn);
  const closeIn = prog(f, P1_CUT - 4, P1_CUT + 12, easeOut);
  const drift = prog(f, P1_CUT, 210, easeInOut);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {f < P1_CUT + 4 && (
        <AbsoluteFill style={{transform: `scale(${1 + zoom * 1.4})`, transformOrigin: '600px 1100px', filter: zoom > 0.05 ? `blur(${zoom * 14}px)` : undefined}}>
          <BanquetHall f={f} push={push} />
        </AbsoluteFill>
      )}
      {f >= P1_CUT - 4 && (
        <AbsoluteFill style={{opacity: closeIn}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 50% at 50% 40%, #16204a, #05070f 75%)'}} />
          <Bokeh count={20} seed={209} minR={30} maxR={110} opacity={0.35} colors={[C.warm, C.goldLight, '#7d93d8']} drift={0.12} />
          <div style={{position: 'absolute', left: 540 - 280, top: 560, transform: `scale(${1.12 - 0.12 * closeIn + 0.04 * drift}) rotate(${-4 + 2 * drift}deg)`, transformOrigin: '280px 500px'}}>
            <Phone width={560} screenGlow={0.2} glare={0.2 + 0.3 * drift}>
              <EmptyCalendarScreen f={f - P1_CUT} />
            </Phone>
            <svg width={700} height={600} viewBox="0 0 700 600" style={{position: 'absolute', left: -120, top: 820}}>
              <path d="M 60 600 C 60 420 90 300 150 250 C 190 220 230 240 240 280 L 250 330 C 300 300 420 300 520 320 C 600 340 640 420 640 600 Z" fill="#0b0d18" />
              <path d="M 150 250 C 190 220 230 240 240 280" stroke={C.warm} strokeWidth="4" fill="none" opacity="0.5" />
            </svg>
          </div>
          <Vignette strength={0.75} />
        </AbsoluteFill>
      )}
      <TopShade />
      <Headline lines={[{text: 'АСАБАСЫЗ БА?', gold: true}]} inAt={1} outAt={96} top={300} size={124} slam />
      <Headline lines={[{text: 'ТОЙҒА ТАПСЫРЫС'}, {text: 'ІЗДЕП ЖҮРСІЗ БЕ?', gold: true}]} inAt={108} outAt={198} top={240} size={94} />
      <Grain />
    </AbsoluteFill>
  );
};

// =================================================================== P2 — hosts: stage → order listings
const FLOAT_CARDS = [
  {type: 'Үйлену тойы', date: '20 маусым', need: 'Асаба · Әнші', x: 24, y: 760, rot: -7, depth: 1.0, at: 45},
  {type: 'Қыз ұзату', date: '5 шілде', need: 'Асаба · Баянист', x: 700, y: 1010, rot: 6, depth: 0.9, at: 55},
  {type: 'Мерейтой', date: '28 шілде', need: 'Асаба · DJ', x: 40, y: 1330, rot: -4, depth: 0.82, at: 65},
];

const FloatCard: React.FC<{c: (typeof FLOAT_CARDS)[number]; lf: number; fps: number; exit: number}> = ({c, lf, fps, exit}) => {
  const sp = spr(lf, fps, c.at, 13, 0.7);
  if (lf < c.at) return null;
  const fromX = 540 - 170 - c.x;
  const fromY = 1080 - c.y;
  const bob = Math.sin((lf + c.at) / 18) * 10;
  return (
    <div
      style={{
        position: 'absolute',
        left: c.x,
        top: c.y,
        width: 360,
        padding: '22px 24px',
        borderRadius: 26,
        background: 'linear-gradient(160deg, rgba(28,38,78,0.92), rgba(10,16,40,0.92))',
        border: `1.5px solid rgba(214,178,94,0.7)`,
        boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 40px rgba(214,178,94,${0.18 * sp})`,
        transform: `translate(${(1 - sp) * fromX}px, ${(1 - sp) * fromY + bob - exit * 80}px) rotate(${c.rot * sp}deg) scale(${(0.3 + 0.7 * sp) * c.depth})`,
        opacity: Math.min(1, sp * 1.5) * (1 - exit),
        fontFamily: FONT.sans,
        color: C.white,
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontWeight: 800, fontSize: 30, whiteSpace: 'nowrap'}}>{c.type}</div>
        <div style={{fontSize: 18, fontWeight: 800, color: C.navy900, background: GOLD_GRADIENT, borderRadius: 999, padding: '4px 12px'}}>ЖАҢА</div>
      </div>
      <div style={{marginTop: 8, fontSize: 24, color: 'rgba(251,246,236,0.7)'}}>{c.date}</div>
      <div style={{marginTop: 12, fontSize: 24, fontWeight: 700, color: C.goldLight}}>{c.need}</div>
    </div>
  );
};

const P2_PHONE = 105;
const P2_TAP = 186;

const CheeringHands: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: 'blur(4px)'}}>
    {Array.from({length: 7}).map((_, i) => {
      const x = 80 + i * 150 + rand(i + 40) * 40;
      const up = Math.sin(f / 7 + i * 1.3);
      return (
        <g key={i} stroke="#030208" strokeWidth={34} strokeLinecap="round" fill="none">
          <path d={`M ${x} 1820 L ${x - 30 + up * 14} ${1640 - up * 30}`} />
          <path d={`M ${x + 40} 1820 L ${x + 80 - up * 14} ${1650 - up * 24}`} />
        </g>
      );
    })}
  </svg>
);

export const P2Hosts: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = prog(f, P2_PHONE - 8, P2_PHONE + 10, easeInOut);
  const phoneIn = prog(f, P2_PHONE - 6, P2_PHONE + 14, easeOut);
  const lf = f - P2_PHONE;
  const sentP = prog(f, P2_TAP + 2, P2_TAP + 8);
  return (
    <AbsoluteFill style={{background: '#07050c'}}>
      {f < P2_PHONE + 12 && (
        <AbsoluteFill style={{transform: `scale(${1 + zoom * 1.4})`, transformOrigin: '540px 520px', filter: zoom > 0.02 ? `blur(${zoom * 16}px)` : undefined, opacity: 1 - zoom * 0.7}}>
          <AbsoluteFill style={{transform: 'translateY(170px)'}}>
            <Stage f={f} />
          </AbsoluteFill>
          <CheeringHands f={f} />
          <GoldParticles count={40} seed={212} speed={-1} />
          <Vignette strength={0.8} />
        </AbsoluteFill>
      )}
      {f >= P2_PHONE - 6 && (
        <AbsoluteFill style={{opacity: phoneIn}}>
          <AbsoluteFill style={{opacity: zoom}}>
            <StudioBg keyY={55} />
            <Bokeh count={16} seed={214} opacity={0.3} />
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 540 - 260, top: 540, transform: `scale(${1.5 - 0.5 * phoneIn}) translateY(${(1 - phoneIn) * 120}px)`, transformOrigin: '260px 300px'}}>
            <Phone width={520} glare={0.2 + lf / 300}>
              <OrdersScreen f={lf} sentP={sentP} />
              <Tap x={195} y={288} p={prog(f, P2_TAP - 4, P2_TAP + 12, (x) => x)} />
            </Phone>
          </div>
          {FLOAT_CARDS.map((c) => (
            <FloatCard key={c.type} c={c} lf={lf} fps={fps} exit={prog(f, 222, 236, easeIn)} />
          ))}
          <GoldParticles count={20} seed={215} opacity={0.2 + 0.4 * sentP} />
        </AbsoluteFill>
      )}
      <TopShade />
      <Headline lines={[{text: 'АСАБАЛАРҒА'}, {text: 'ЖАҢА МҮМКІНДІК!', gold: true}]} inAt={4} outAt={P2_PHONE - 6} top={240} size={98} slam stagger={4} />
      <Headline lines={[{text: 'ТОЙ ТАПСЫРЫСТАРЫ'}, {text: 'БІР ЖЕРДЕ!', gold: true}]} inAt={P2_PHONE + 8} outAt={228} top={240} size={92} />
      <ConceptNote p={prog(f, P2_PHONE + 10, P2_PHONE + 30) * (1 - prog(f, 226, 236))} top={1700} />
      <Grain />
    </AbsoluteFill>
  );
};

// =================================================================== P3 — musicians
const Waveform: React.FC<{f: number; top: number; p: number}> = ({f, top, p}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0.75 * p}}>
    {Array.from({length: 36}).map((_, i) => {
      const env = Math.sin((i / 35) * Math.PI);
      const h = 10 + 120 * env * (0.35 + 0.65 * Math.abs(Math.sin(f / 4.3 + i * 0.7) * Math.cos(f / 7.1 + i * 1.9)));
      return <div key={i} style={{width: 9, height: h * p, borderRadius: 5, background: 'linear-gradient(180deg, #F3DB9A, #B8862E)', boxShadow: '0 0 12px rgba(243,219,154,0.5)'}} />;
    })}
  </div>
);

const P3_AT = [0, 52, 104];
const P3_PHONE = 156;
const P3_LABELS = ['БАЯНИСТЕР', 'ДОМБЫРАШЫЛАР', 'ӘНШІЛЕР'];

export const P3Musicians: React.FC = () => {
  const f = useCurrentFrame();
  const cur = P3_AT.reduce((a, t, i) => (f >= t ? i : a), 0);
  const phoneIn = prog(f, P3_PHONE - 6, P3_PHONE + 14, easeOut);
  const lf = f - P3_PHONE;
  return (
    <AbsoluteFill style={{background: '#05040a'}}>
      {f < P3_PHONE + 10 && (
        <AbsoluteFill style={{transform: `scale(${1.08 - 0.08 * prog(f, P3_AT[cur], P3_AT[cur] + 8, easeOut)})`, opacity: 1 - phoneIn}}>
          <Panel def={PANELS[cur]} f={f - P3_AT[cur] + 10} i={cur} />
          <PanelLabel text={P3_LABELS[cur]} p={prog(f, P3_AT[cur] + 3, P3_AT[cur] + 12)} />
          <Waveform f={f} top={1600} p={prog(f, 4, 16)} />
          <AbsoluteFill style={{background: '#FFF1CF', mixBlendMode: 'screen', opacity: cur > 0 ? 0.55 * (1 - prog(f, P3_AT[cur], P3_AT[cur] + 6)) : 0}} />
          {/* wedding atmosphere: warm garland of lights at the top */}
          <svg width={1080} height={300} viewBox="0 0 1080 300" style={{position: 'absolute', top: 560, left: 0, opacity: 0.6}}>
            <path d="M -20 40 Q 540 200 1100 40" stroke="#3a2a1a" strokeWidth={2} fill="none" />
            {Array.from({length: 16}).map((_, i) => {
              const x = -20 + (i / 15) * 1120;
              const y = 40 + 160 * (1 - ((x - 540) / 560) ** 2) * 0.5 * 1.0;
              return <circle key={i} cx={x} cy={y} r={7} fill="#FFD9A0" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />;
            })}
          </svg>
        </AbsoluteFill>
      )}
      {f >= P3_PHONE - 6 && (
        <AbsoluteFill style={{opacity: phoneIn}}>
          <StudioBg keyY={55} />
          <Bokeh count={16} seed={223} opacity={0.3} />
          <div style={{position: 'absolute', left: 540 - 260, top: 560, transform: `scale(${1.3 - 0.3 * phoneIn}) translateY(${(1 - phoneIn) * 160}px)`, transformOrigin: '260px 400px'}}>
            <Phone width={520} glare={0.3 + lf / 300}>
              <ProfilesScreen f={lf} scroll={220 * prog(f, 186, 212, easeInOut)} />
            </Phone>
          </div>
          <TopShade />
          <Headline lines={[{text: 'БАЯНИСТЕР', size: 70}, {text: 'ДОМБЫРАШЫЛАР', gold: true, size: 70}, {text: 'ӘНШІЛЕР', size: 70}]} inAt={P3_PHONE + 4} outAt={228} top={200} rule={false} stagger={4} />
          <ConceptNote p={prog(f, P3_PHONE + 10, P3_PHONE + 30) * (1 - prog(f, 226, 236))} top={1700} />
        </AbsoluteFill>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

// =================================================================== P4 — build your team
const SLOTS = [
  {x: 230, y: 760, kind: 'bayan' as const, seed: 21, label: 'Баянист', at: 30},
  {x: 850, y: 760, kind: 'dombra' as const, seed: 22, label: 'Домбырашы', at: 42},
  {x: 190, y: 1120, kind: 'singer' as const, seed: 23, label: 'Әнші', at: 54},
  {x: 890, y: 1120, kind: 'dj' as const, seed: 24, label: 'DJ', at: 66},
];
const P4_PHONE = 96;
const P4_ACCEPT = 150;
const P4_TEAM = 168;
const P4_ACC = [189, 198, 207];

export const P4Team: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const phoneIn = prog(f, P4_PHONE - 6, P4_PHONE + 14, easeOut);
  const toTeam = prog(f, P4_TEAM, P4_TEAM + 10, easeInOut);
  const plane = prog(f, 78, 98, easeIn);
  const accepted = [0, ...P4_ACC.map((t, i) => (f >= t ? i + 1 : -1)).filter((i) => i >= 0)];
  return (
    <AbsoluteFill style={{background: C.navy950}}>
      {f < P4_PHONE + 10 && (
        <AbsoluteFill style={{opacity: 1 - phoneIn}}>
          <StudioBg keyY={50} />
          <Bokeh count={14} seed={230} opacity={0.3} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            {SLOTS.map((s, i) => {
              const link = prog(f, s.at + 8, s.at + 20);
              const k = ((f * 0.035 + i * 0.25) % 1) * link;
              return (
                <g key={i}>
                  <line x1={540} y1={1080} x2={540 + (s.x - 540) * link} y2={1080 + (s.y - 1080) * link} stroke={C.gold} strokeWidth={2.5} strokeDasharray="8 8" opacity={0.6 * link} />
                  {link > 0.99 && <circle cx={540 + (s.x - 540) * k} cy={1080 + (s.y - 1080) * k} r={9} fill={C.goldLight} opacity={0.9} style={{filter: 'drop-shadow(0 0 8px #F3DB9A)'}} />}
                </g>
              );
            })}
            <g transform={`translate(540 1640) scale(${1.0 + 0.04 * prog(f, 0, 90)})`}>
              <HostWithPhone />
            </g>
            {SLOTS.map((s, i) => {
              const p = prog(f, 2 + i * 3, 12 + i * 3);
              return (
                <g key={i} opacity={p * (1 - prog(f, s.at, s.at + 6))} transform={`translate(${s.x} ${s.y}) scale(${0.6 + 0.4 * p})`}>
                  <circle r={80} fill="rgba(10,17,40,0.75)" stroke={C.gold} strokeWidth={3} strokeDasharray="10 9" transform={`rotate(${f * 2})`} />
                  <text textAnchor="middle" y={22} fontFamily="Inter Display" fontWeight={900} fontSize={64} fill={C.goldLight}>
                    +
                  </text>
                </g>
              );
            })}
          </svg>
          {SLOTS.map((s) => {
            const sp = spr(f, fps, s.at, 12, 0.6);
            if (f < s.at) return null;
            return (
              <div key={s.label} style={{position: 'absolute', left: s.x - 90, top: s.y - 90, width: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${sp})`}}>
                <Portrait kind={s.kind} size={180} seed={s.seed} ring />
                <div style={{marginTop: 14, padding: '8px 20px', borderRadius: 999, background: 'rgba(10,17,40,0.9)', border: `1.5px solid ${C.gold}`, fontFamily: FONT.sans, fontWeight: 700, fontSize: 32, color: C.white, whiteSpace: 'nowrap'}}>{s.label}</div>
              </div>
            );
          })}
          {/* invitation flies out of the host's phone */}
          {plane > 0 && plane < 1 && (
            <div style={{position: 'absolute', left: 520 + plane * 600, top: 1060 - plane * 700, transform: `rotate(-20deg) scale(${1 + plane})`, opacity: 1 - plane * 0.6}}>
              <Send size={70} color={C.goldLight} strokeWidth={2} />
            </div>
          )}
          <Vignette />
        </AbsoluteFill>
      )}
      {f >= P4_PHONE - 6 && (
        <AbsoluteFill style={{opacity: phoneIn}}>
          <StudioBg keyY={55} />
          <Bokeh count={16} seed={233} opacity={0.3} />
          <div style={{position: 'absolute', left: 540 - 260, top: 560, transform: `scale(${1.3 - 0.3 * phoneIn}) translateY(${(1 - phoneIn) * 160}px)`, transformOrigin: '260px 400px'}}>
            <Phone width={520} glare={0.3 + (f - P4_PHONE) / 300}>
              {toTeam < 1 && (
                <div style={{position: 'absolute', inset: 0, opacity: 1 - toTeam}}>
                  <InviteScreen f={f - P4_PHONE} acceptP={prog(f, P4_ACCEPT + 2, P4_ACCEPT + 8)} />
                  <Tap x={265} y={536} p={prog(f, P4_ACCEPT - 4, P4_ACCEPT + 12, (x) => x)} />
                </div>
              )}
              {toTeam > 0 && (
                <div style={{position: 'absolute', inset: 0, opacity: toTeam, transform: `translateX(${(1 - toTeam) * 60}px)`}}>
                  <TeamScreen f={f - P4_TEAM + 30} tab={2} tabP={1} accepted={accepted} />
                </div>
              )}
            </Phone>
          </div>
          <GoldParticles count={24} seed={234} opacity={0.2 + 0.15 * accepted.length} />
          <ConceptNote p={prog(f, P4_PHONE + 10, P4_PHONE + 30) * (1 - prog(f, 228, 238))} top={1700} />
        </AbsoluteFill>
      )}
      <TopShade />
      <Headline lines={[{text: 'ӨЗ КОМАНДАҢДЫ'}, {text: 'ЖИНА!', gold: true, size: 120}]} inAt={4} outAt={228} top={220} size={92} slam stagger={5} />
      <Grain />
    </AbsoluteFill>
  );
};

// =================================================================== P5 — TOP advertising (shared pricing scene)
export const P5Top: React.FC = () => <Scene5Top headline={[{text: 'ҚЫЗМЕТІҢДІ'}, {text: 'ЖАРНАМАЛА!', gold: true}]} total={270} delay={20} />;

// =================================================================== P6 — finale
const P6_RIBBON = 70;
const ROLES = ['АСАБА', 'БАЯНИСТ', 'ДОМБЫРАШЫ', 'ӘНШІ', 'БИШІ', 'DJ', 'ДЫБЫС ОПЕРАТОРЫ'];

const RoleRibbon: React.FC<{f: number; top: number; dir: 1 | -1; filled?: boolean; p: number}> = ({f, top, dir, filled, p}) => {
  const items = [...ROLES, ...ROLES, ...ROLES];
  const shift = ((f * 2.6) % 1400) * dir;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        width: 1080,
        height: 74,
        overflow: 'hidden',
        opacity: p,
        transform: `translateX(${(1 - p) * 200 * dir}px)`,
        WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)',
        maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)',
      }}
    >
      <div style={{display: 'flex', gap: 18, position: 'absolute', left: dir === 1 ? -1400 + shift : shift, top: 6, whiteSpace: 'nowrap'}}>
        {items.map((r, i) => (
          <div
            key={i}
            style={{
              padding: '10px 26px',
              borderRadius: 999,
              border: `2px solid ${C.gold}`,
              background: filled ? 'rgba(214,178,94,0.18)' : 'rgba(10,16,40,0.6)',
              fontFamily: FONT.display,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '0.08em',
              color: filled ? C.white : C.goldLight,
            }}
          >
            {r}
          </div>
        ))}
      </div>
    </div>
  );
};
const P6_CTA = 120;

export const P6Final: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flash = 1 - prog(f, 0, 12, easeOut);
  const draw = prog(f, 10, 58, easeInOut);
  const markS = spr(f, fps, 8, 16, 1);
  const wordP = prog(f, 40, 70, easeOut);
  const ribbonP = prog(f, P6_RIBBON, P6_RIBBON + 18, easeOut);
  const wave = prog(f, 2, 34, easeOut);
  const shine = prog(f, P6_CTA + 20, P6_CTA + 44, easeInOut);
  const cta = spr(f, fps, P6_CTA, 13, 0.8);
  const beam = (a: number, x: number, k: number) => (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: -300,
        width: 260,
        height: 2600,
        transformOrigin: '130px 0',
        transform: `rotate(${a + Math.sin(f / 50 + k) * 3}deg)`,
        background: 'linear-gradient(180deg, rgba(243,219,154,0.22), rgba(243,219,154,0.0) 70%)',
        filter: 'blur(10px)',
        mixBlendMode: 'screen',
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: C.navy950}}>
      <StudioBg keyY={40} />
      {beam(-24, 120, 0)}
      {beam(22, 700, 1)}
      {beam(-6, 420, 2)}
      <div style={{position: 'absolute', top: 470, left: 0, opacity: prog(f, 20, 50)}}>
        <OrnamentBand width={1080} unit={70} opacity={0.22} />
      </div>
      <div style={{position: 'absolute', top: 1560, left: 0, opacity: prog(f, 20, 50), transform: 'scaleY(-1)'}}>
        <OrnamentBand width={1080} unit={70} opacity={0.22} />
      </div>
      <GoldParticles count={80} seed={260} opacity={0.9} speed={0.8} />
      <Headline lines={[{text: 'АСАБАЛАР МЕН ӨНЕР', size: 62}, {text: 'АДАМДАРЫНА АРНАЛҒАН!', gold: true, size: 62}]} inAt={8} top={250} rule={false} stagger={3} />
      {/* shockwave from the emblem slam */}
      <div style={{position: 'absolute', left: 540 - 700 * wave, top: 720 - 700 * wave, width: 1400 * wave, height: 1400 * wave, borderRadius: '50%', border: `${6 * (1 - wave) + 1}px solid ${C.goldLight}`, opacity: 0.8 * (1 - wave), boxShadow: `0 0 60px rgba(243,219,154,${0.6 * (1 - wave)})`}} />
      <div style={{position: 'absolute', left: 540 - 140, top: 580, transform: `scale(${0.6 + 0.4 * markS})`}}>
        <LogoMark size={280} draw={draw} fill={prog(f, 46, 64)} glow={0.5 + 0.5 * flash + 0.2 * Math.sin(f / 15)} id="pro6" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 910, display: 'flex', justifyContent: 'center', opacity: wordP, filter: wordP < 1 ? `blur(${(1 - wordP) * 10}px)` : undefined}}>
        <Wordmark fontSize={108} tracking={0.16 + (1 - wordP) * 0.4} sheen={prog(f, 70, 110)} />
      </div>
      <RoleRibbon f={f} top={1050} dir={-1} p={ribbonP} />
      <RoleRibbon f={f} top={1136} dir={1} filled p={prog(f, P6_RIBBON + 6, P6_RIBBON + 24, easeOut)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1262, display: 'flex', justifyContent: 'center', opacity: Math.min(1, cta * 1.4)}}>
        <div
          style={{
            transform: `scale(${cta * (1 + 0.015 * Math.sin(f / 8))})`,
            padding: '26px 46px',
            borderRadius: 34,
            background: GOLD_GRADIENT,
            boxShadow: `0 0 ${60 + 20 * Math.sin(f / 8)}px rgba(243,219,154,0.45)`,
            textAlign: 'center',
            fontFamily: FONT.display,
            fontWeight: 900,
            color: C.navy900,
            lineHeight: 1.12,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{position: 'absolute', top: -40, bottom: -40, width: 120, left: -200 + shine * 1100, transform: 'skewX(-20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)'}} />
          <div style={{fontSize: 50}}>ҚАЗІРДЕН БАСТАП</div>
          <div style={{fontSize: 50}}>ТІРКЕЛУГЕ ДАЙЫНДАЛЫҢЫЗ!</div>
        </div>
      </div>
      <LightSweep p={prog(f, 44, 80)} opacity={0.4} width={260} />
      <AbsoluteFill style={{background: '#FFF4D6', opacity: flash * 0.6}} />
      <Vignette strength={0.7} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
