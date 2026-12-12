import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Disc3, Mic, MicVocal} from 'lucide-react';
import {C, FONT} from '../theme';
import {easeInOut, easeOut, prog, spr} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, LightSweep, StudioBg, Vignette} from '../components/Fx';
import {ConceptNote, Headline} from '../components/Headline';
import {Phone} from '../components/Phone';
import {HomeScreen, SplashScreen} from '../app/screens';
import {BayanIcon, DombraIcon} from '../app/ui';

const SPLASH_AT = 30;
const HOME_AT = 72;

const PILLS = [
  {label: 'Асабалар', icon: <Mic size={30} color={C.gold} />, x: 40, y: 760, at: 96, depth: 1.2},
  {label: 'Әншілер', icon: <MicVocal size={30} color={C.gold} />, x: 742, y: 880, at: 102, depth: 0.9},
  {label: 'Баяншылар', icon: <BayanIcon size={32} />, x: 30, y: 1120, at: 108, depth: 1.0},
  {label: 'Домбырашылар', icon: <DombraIcon size={32} />, x: 650, y: 1260, at: 114, depth: 1.3},
  {label: 'DJ', icon: <Disc3 size={30} color={C.gold} />, x: 120, y: 1400, at: 120, depth: 0.8},
];

export const Scene2Solution: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spr(f, fps, 2, 20, 1.1);
  const settle = prog(f, 0, 50, easeOut);
  const toHome = prog(f, HOME_AT - 6, HOME_AT + 6, easeInOut);
  const scroll = 170 * prog(f, 120, 172, easeInOut);
  const float = Math.sin(f / 26) * 8;
  const outZoom = prog(f, 168, 180, (x) => x * x);
  return (
    <AbsoluteFill style={{background: C.navy950}}>
      <StudioBg keyY={52} />
      <Bokeh count={18} seed={21} minR={20} maxR={80} opacity={0.3} colors={[C.goldLight, C.gold, '#6c84d8']} drift={0.2} />
      {/* horizon flare on the hit */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1060,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${C.goldLight}, transparent)`,
          boxShadow: `0 0 60px 20px rgba(243,219,154,0.45)`,
          opacity: (1 - prog(f, 4, 30)) * prog(f, 0, 3),
          transform: `scaleX(${0.3 + prog(f, 0, 16) * 1.2})`,
        }}
      />
      {/* floor glow under the phone */}
      <div style={{position: 'absolute', left: 140, right: 140, top: 1500, height: 200, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(214,178,94,0.35), transparent 70%)', opacity: settle}} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + outZoom * 0.9})`, transformOrigin: '540px 1040px', opacity: 1 - outZoom * 0.6}}>
        <div style={{position: 'absolute', left: 540 - 265, top: 500, perspective: 1600}}>
          <div
            style={{
              transform: `translateY(${(1 - rise) * 900 + float}px) rotateX(${(1 - settle) * 28}deg) rotateY(${(1 - settle) * -32 + Math.sin(f / 40) * 3}deg) rotateZ(${(1 - settle) * 8}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <Phone width={530} glare={0.1 + f / 220} screenGlow={1}>
              {f < HOME_AT + 6 && (
                <div style={{position: 'absolute', inset: 0, opacity: f < SPLASH_AT ? prog(f, SPLASH_AT - 12, SPLASH_AT) : 1 - toHome * 0.0}}>
                  {f >= SPLASH_AT - 12 ? <SplashScreen f={f - SPLASH_AT + 6} /> : null}
                </div>
              )}
              {f >= HOME_AT - 6 && (
                <div style={{position: 'absolute', inset: 0, opacity: toHome, transform: `scale(${1.08 - 0.08 * toHome})`}}>
                  <HomeScreen f={f - HOME_AT} scroll={scroll} highlightCat={f > 150 ? 0 : -1} />
                </div>
              )}
            </Phone>
          </div>
        </div>
        {/* floating category pills (parallax, in front of the phone) */}
        {PILLS.map((p, i) => {
          const s = spr(f, fps, p.at, 14, 0.7);
          if (f < p.at) return null;
          const drift = (f - p.at) * 0.6 * p.depth;
          return (
            <div
              key={p.label}
              style={{
                position: 'absolute',
                left: p.x + (i % 2 ? drift : -drift) * 0.3,
                top: p.y - drift + Math.sin(f / 20 + i) * 6,
                transform: `scale(${s * (0.85 + 0.15 * p.depth)})`,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '16px 26px 16px 18px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, rgba(24,38,79,0.92), rgba(10,17,40,0.92))',
                border: `1.5px solid rgba(214,178,94,0.55)`,
                boxShadow: '0 16px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
                opacity: s,
              }}
            >
              {p.icon}
              <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 34, color: C.white, whiteSpace: 'nowrap'}}>{p.label}</div>
            </div>
          );
        })}
      </div>
      <LightSweep p={prog(f, 34, 70)} opacity={0.25} />
      <GoldParticles count={30} seed={4} opacity={0.6} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,28,0.85) 0%, rgba(5,10,28,0) 30%)'}} />
      <Headline lines={[{text: 'БӘРІ'}, {text: 'БІР ЖЕРДЕ!', gold: true}]} inAt={8} outAt={168} top={230} size={104} stagger={4} />
      <ConceptNote p={prog(f, 60, 80) * (1 - prog(f, 165, 175))} top={1700} />
      <Vignette strength={0.6} />
      <Grain />
    </AbsoluteFill>
  );
};
