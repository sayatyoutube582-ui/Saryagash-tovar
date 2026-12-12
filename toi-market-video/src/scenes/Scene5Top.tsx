import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clock, Crown, Zap, Star} from 'lucide-react';
import {C, FONT, GOLD_GRADIENT} from '../theme';
import {easeInOut, easeOut, prog, spr} from '../lib/anim';
import {Bokeh, GoldParticles, Grain, LightSweep, StudioBg, Vignette} from '../components/Fx';
import {ConceptNote, Headline, Kicker} from '../components/Headline';
import {Phone} from '../components/Phone';
import {TopScreen} from '../app/screens';

// Prices are fixed by the business brief. Do not change without approval.
export const PACKAGES = [
  {name: 'START', price: 300, duration: '24 сағат', icon: Zap, at: 18},
  {name: 'PRO', price: 700, duration: '3 күн', icon: Star, at: 33},
  {name: 'VIP', price: 1000, duration: '7 күн', icon: Crown, at: 48},
] as const;

const VIP_TAP = 108; // 30.6 s in the customers ad

const fmt = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, '0')}` : String(n));

const PriceCard: React.FC<{i: number; f: number; vipTap?: number}> = ({i, f, vipTap = VIP_TAP}) => {
  const {fps} = useVideoConfig();
  const pk = PACKAGES[i];
  const s = spr(f, fps, pk.at, 17, 0.8);
  const count = prog(f, pk.at + 2, pk.at + 22, easeOut);
  // count up in clean steps of 10 so the digits read like an odometer
  const val = Math.round((pk.price * count) / 10) * 10;
  const vip = pk.name === 'VIP';
  const chosen = prog(f, vipTap + 2, vipTap + 12);
  const dim = vip ? 0 : chosen * 0.45;
  const Icon = pk.icon;
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 590 + i * 260,
        width: 900,
        height: 228,
        transform: `translateX(${(1 - s) * 900}px) scale(${vip ? 1 + 0.04 * chosen : 1 - 0.02 * chosen})`,
        opacity: Math.min(1, s * 1.4) * (1 - dim),
        borderRadius: 34,
        padding: 2.5,
        background: vip ? GOLD_GRADIENT : 'linear-gradient(135deg, rgba(214,178,94,0.55), rgba(214,178,94,0.12))',
        boxShadow: vip ? `0 24px 70px rgba(214,178,94,${0.25 + 0.3 * chosen})` : '0 20px 50px rgba(0,0,0,0.45)',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 32,
          background: vip ? `linear-gradient(135deg, #22336A, ${C.navy900} 70%)` : `linear-gradient(135deg, ${C.navy800}, ${C.navy900})`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 46px',
          gap: 30,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{width: 96, height: 96, borderRadius: 28, background: vip ? GOLD_GRADIENT : 'rgba(214,178,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
          <Icon size={48} color={vip ? C.navy900 : C.gold} strokeWidth={2} fill={vip ? C.navy900 : 'none'} />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 58, letterSpacing: '0.12em', color: vip ? C.goldLight : C.white}}>{pk.name}</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 6}}>
            <Clock size={30} color={C.muted} />
            <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 36, color: C.muted}}>{pk.duration}</div>
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
          <div
            style={{
              fontFamily: FONT.display,
              fontWeight: 900,
              fontSize: 104,
              letterSpacing: '-0.03em',
              fontVariantNumeric: 'tabular-nums',
              backgroundImage: GOLD_GRADIENT,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {fmt(val)}
          </div>
          <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 64, color: C.goldLight}}>₸</div>
        </div>
        {/* sheen on arrival */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 160,
            left: -200 + prog(f, pk.at + 10, pk.at + 30) * 1300,
            background: 'linear-gradient(90deg, transparent, rgba(255,240,200,0.18), transparent)',
            transform: 'skewX(-20deg)',
          }}
        />
      </div>
    </div>
  );
};

type HLine = {text: string; gold?: boolean; size?: number};

/** Reused by the professionals ad: `delay` stretches the card phase, `total` is the scene length in frames. */
export const Scene5Top: React.FC<{headline?: HLine[]; total?: number; delay?: number}> = ({
  headline = [{text: 'ӨЗІҢІЗДІ'}, {text: 'ЖАРНАМАЛАҢЫЗ!', gold: true}],
  total = 240,
  delay = 0,
}) => {
  const f = useCurrentFrame();
  const TO_PHONE = 120 + delay;
  const PROMOTE = 150 + delay;
  const cardsOut = prog(f, TO_PHONE - 4, TO_PHONE + 10, easeInOut);
  const phoneP = prog(f, TO_PHONE + 2, TO_PHONE + 20, easeOut);
  const promoteP = prog(f, PROMOTE, PROMOTE + 18, easeInOut);
  const out = prog(f, total - 12, total, (x) => x * x);
  return (
    <AbsoluteFill style={{background: C.navy950}}>
      <StudioBg keyY={45} />
      <Bokeh count={16} seed={90} opacity={0.28} />
      <AbsoluteFill style={{opacity: 1 - cardsOut, transform: `translateY(${-cardsOut * 120}px) scale(${1 - cardsOut * 0.08})`}}>
        <Kicker text="TOP ЖАРНАМА" top={540} p={prog(f, 10, 24)} />
        {[0, 1, 2].map((i) => (
          <PriceCard key={i} i={i} f={f} vipTap={VIP_TAP + delay} />
        ))}
        <div
          style={{
            position: 'absolute',
            top: 1390,
            left: 110,
            right: 110,
            textAlign: 'center',
            fontFamily: FONT.sans,
            fontWeight: 500,
            fontSize: 28,
            lineHeight: 1.4,
            color: C.muted,
            opacity: prog(f, 60, 76),
          }}
        >
          Профиліңіз таңдалған мерзімге TOP бөлімінде көрсетіледі.
          <br />
          Тапсырыс санына кепілдік берілмейді.
        </div>
      </AbsoluteFill>
      {f >= TO_PHONE && (
        <AbsoluteFill style={{opacity: phoneP * (1 - out * 0.5)}}>
          <div style={{position: 'absolute', left: 540 - 260, top: 540, transform: `translateY(${(1 - phoneP) * 500}px) scale(${1 + out * 0.6})`, transformOrigin: '260px 500px'}}>
            <Phone width={520} glare={0.2 + (f - TO_PHONE) / 200}>
              <TopScreen f={f - TO_PHONE} promoteP={promoteP} />
            </Phone>
          </div>
          {/* gold burst when the profile reaches the TOP */}
          <div style={{position: 'absolute', left: 540 - 400, top: 660, width: 800, height: 400, background: 'radial-gradient(ellipse, rgba(243,219,154,0.35), transparent 65%)', opacity: Math.sin(Math.min(1, prog(f, PROMOTE + 10, PROMOTE + 40)) * Math.PI), mixBlendMode: 'screen'}} />
          <GoldParticles count={40} seed={91} opacity={promoteP} speed={1.4} />
        </AbsoluteFill>
      )}
      <LightSweep p={prog(f, 50, 84)} opacity={0.18} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,28,0.85) 0%, rgba(5,10,28,0) 30%)'}} />
      <Headline lines={headline} inAt={4} outAt={total - 14} top={230} size={100} />
      <ConceptNote p={phoneP * (1 - prog(f, total - 18, total - 8))} top={1700} />
      {/* riser flash into the reveal */}
      <AbsoluteFill style={{background: '#FFF4D6', opacity: out * 0.6}} />
      <Vignette strength={0.6} />
      <Grain />
    </AbsoluteFill>
  );
};
