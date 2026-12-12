import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Check, HelpCircle, PhoneMissed, Search} from 'lucide-react';
import {C, FONT} from '../theme';
import {clamp, easeInOut, easeOut, prog, spr} from '../lib/anim';
import {Bokeh, Grain, Vignette} from '../components/Fx';
import {Headline} from '../components/Headline';
import {Phone} from '../components/Phone';
import {SeatedBust, TusKiiz} from '../characters/People';
import {Footage} from '../components/Footage';
import {FOOTAGE} from '../footage';

const CUT = 100; // wide shot -> phone close-up

/** Wedding to-do note on the table: tells the story without narration. */
const TodoNote: React.FC = () => {
  const row = (done: boolean, label: string) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: '#2b2116'}}>
      {done ? <Check size={22} color="#3c7a46" strokeWidth={3} /> : <HelpCircle size={22} color="#a3402f" strokeWidth={2.6} />}
      <span style={{textDecoration: done ? 'line-through' : undefined, opacity: done ? 0.6 : 1}}>{label}</span>
    </div>
  );
  return (
    <div style={{width: 300, padding: '18px 22px', background: 'linear-gradient(170deg, #F7EEDC, #E6D6B8)', borderRadius: 6, boxShadow: '0 20px 40px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', gap: 8}}>
      <div style={{fontFamily: FONT.serif, fontWeight: 700, fontSize: 30, color: '#5a1520', letterSpacing: '0.06em'}}>ТОЙ ТІЗІМІ</div>
      {row(true, 'Мейрамхана')}
      {row(true, 'Шақыру қағазы')}
      {row(false, 'Асаба')}
      {row(false, 'Әнші, баяншы')}
      {row(false, 'Домбыра, DJ')}
    </div>
  );
};

const WideShot: React.FC<{f: number}> = ({f}) => {
  const push = prog(f, 0, CUT, easeInOut);
  const zoomOut = prog(f, CUT - 10, CUT + 2, (x) => x * x);
  const notify = prog(f, 42, 50) * (1 - prog(f, 64, 80));
  const glow = 0.75 + 0.25 * notify;
  return (
    <AbsoluteFill style={{transform: `scale(${1.02 + 0.08 * push + zoomOut * 1.6})`, transformOrigin: '1010px 1370px', filter: zoomOut > 0.05 ? `blur(${zoomOut * 14}px)` : undefined}}>
      {/* room */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 30% at 70% 18%, rgba(255,170,90,0.35), transparent 70%),
            radial-gradient(ellipse 50% 40% at 25% 45%, rgba(255,150,80,0.18), transparent 70%),
            linear-gradient(180deg, #1B1530 0%, #24162A 45%, #150E1B 100%)`,
        }}
      />
      {/* wall carpet, slightly soft (depth of field) */}
      <div style={{position: 'absolute', left: 230, top: 560, transform: `translateX(${-14 * push}px)`, filter: 'blur(2.5px)', opacity: 0.9}}>
        <TusKiiz w={620} h={434} />
      </div>
      {/* hanging lamp */}
      <div style={{position: 'absolute', left: 735, top: 0, width: 3, height: 430, background: '#0b0810'}} />
      <div style={{position: 'absolute', left: 700, top: 420, width: 74, height: 40, borderRadius: '40px 40px 8px 8px', background: '#2a1a10', boxShadow: '0 30px 120px 60px rgba(255,170,90,0.35)'}} />
      <div style={{position: 'absolute', left: 718, top: 452, width: 38, height: 18, borderRadius: '50%', background: '#FFE2A8', boxShadow: '0 0 40px 18px rgba(255,200,120,0.8)'}} />
      <Bokeh count={14} seed={3} minR={10} maxR={40} opacity={0.35} area={{x: 0, y: 380, w: 1080, h: 700}} drift={0.1} />
      {/* family + table */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `translateX(${-26 * push}px)`}}>
        <defs>
          <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6E1D2A" />
            <stop offset="1" stopColor="#2a0a10" />
          </linearGradient>
        </defs>
        <g transform="translate(300 1330) scale(0.7)">
          <SeatedBust headwear="scarf" tilt={10} armL={[[-112, -700], [-150, -560], [-40, -470]]} armR={[[112, -700], [130, -560], [40, -470]]} rim={C.warm} />
        </g>
        <g transform="translate(640 1335) scale(0.74)">
          <SeatedBust headwear="takiya" tilt={-8} armL={[[-112, -700], [-160, -560], [-80, -470]]} armR={[[112, -700], [170, -560], [110, -470]]} rim={C.warm} />
        </g>
        {/* dastarkhan */}
        <path d="M 60 1300 L 1020 1300 L 1080 1560 L 0 1560 Z" fill="url(#cloth)" />
        <path d="M 60 1300 L 1020 1300" stroke={C.gold} strokeWidth={4} opacity={0.7} />
        <path d="M 30 1420 L 1050 1420" stroke={C.gold} strokeWidth={2} opacity={0.35} strokeDasharray="14 10" />
        {/* teapot + bowls + baursak */}
        <g transform="translate(560 1290)" fill="#0c0a12">
          <ellipse cx="0" cy="-40" rx="56" ry="44" />
          <path d="M 50 -60 C 90 -70 96 -90 104 -100 L 110 -94 C 100 -70 80 -50 50 -38 Z" />
          <rect x="-14" y="-98" width="28" height="18" rx="6" />
          <ellipse cx="0" cy="-40" rx="56" ry="44" fill="none" stroke={C.warm} strokeWidth="3" opacity="0.6" transform="translate(-3 -2)" />
        </g>
        {[180, 800, 880].map((x, i) => (
          <g key={x} transform={`translate(${x} ${1322 + i * 4})`}>
            <path d="M -34 -20 L 34 -20 C 30 6 18 14 0 14 C -18 14 -30 6 -34 -20 Z" fill="#EDE3CF" />
            <path d="M -34 -20 L 34 -20" stroke={C.gold} strokeWidth="3" />
          </g>
        ))}
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={690 + (i % 3) * 22 + (i > 5 ? 11 : 0)} cy={1350 - Math.floor(i / 3) * 14} r={12} fill="#C9873E" stroke="#7a4a1c" strokeWidth="2" />
        ))}
      </svg>
      {/* wedding to-do list on the table */}
      <div style={{position: 'absolute', left: 120, top: 1365, transform: `rotate(-7deg) translateX(${-30 * push}px)`}}>
        <TodoNote />
      </div>
      {/* foreground: the customer with a phone, lit by the screen */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `translateX(${-50 * push}px)`}}>
        <defs>
          <radialGradient id="phoneLight" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity={0.55 * glow} />
            <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={1030} cy={1360} r={300} fill="url(#phoneLight)" />
        <g transform="translate(860 2060) scale(1.05)">
          <SeatedBust
            tilt={22}
            armL={[[-112, -700], [-150, -560], [-60, -520]]}
            armR={[[112, -700], [196, -590], [150, -660]]}
            rim="#D6E4FF"
            details={
              <g transform="rotate(14 150 -700)">
                <rect x={96} y={-800} width={104} height={190} rx={16} fill="#0c0d14" stroke="#3a3f52" strokeWidth={3} />
                <rect x={102} y={-794} width={92} height={178} rx={12} fill="#1b1c22" />
                <rect x={110} y={-770} width={76} height={14} rx={5} fill="#3a3c47" />
                {[0, 1, 2, 3].map((k) => (
                  <g key={k}>
                    <circle cx={118} cy={-735 + k * 30} r={8} fill="#3a3c47" />
                    <rect x={132} y={-740 + k * 30} width={50} height={9} rx={3} fill={k === 1 ? '#e0675a' : '#5a5c68'} />
                  </g>
                ))}
                <rect x={96} y={-800} width={104} height={190} rx={16} fill="#BFD3FF" opacity={0.25 * notify} />
              </g>
            }
          />
        </g>
      </svg>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

/** Generic "old way" screen: scattered chats, missed calls, no answers. Deliberately unbranded. */
const ChaosScreen: React.FC<{f: number}> = ({f}) => {
  const query = 'асаба сарыағаш';
  const typed = query.slice(0, Math.floor(interpolate(f, [4, 34], [0, query.length], clamp)));
  const rows = [
    {n: 'Асаба Болат', m: 'Кешіріңіз, ол күні бос емеспін', miss: false},
    {n: 'Баяншы Серік', m: 'Жауап жоқ', miss: true},
    {n: 'Әнші іздеу', m: 'Кімде нөмірі бар?', miss: false},
    {n: 'Белгісіз нөмір', m: 'Қабылданбаған қоңырау (3)', miss: true},
    {n: 'DJ', m: 'Бағасын кейін айтамын', miss: false},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#121318', fontFamily: FONT.sans}}>
      <div style={{position: 'absolute', top: 70, left: 18, right: 18}}>
        <div style={{fontSize: 30, fontWeight: 800, color: '#ECECEC'}}>Іздеу</div>
        <div style={{marginTop: 12, height: 42, borderRadius: 12, background: '#24252c', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', color: '#ddd', fontSize: 16}}>
          <Search size={17} color="#888" />
          {typed}
          <span style={{width: 2, height: 20, background: '#7aa2ff', opacity: Math.floor(f / 8) % 2 ? 0 : 1}} />
        </div>
        <div style={{marginTop: 18, display: 'flex', flexDirection: 'column'}}>
          {rows.map((r, i) => (
            <div key={i} style={{display: 'flex', gap: 12, alignItems: 'center', padding: '13px 0', borderBottom: '1px solid #24252c', opacity: prog(f, 10 + i * 5, 20 + i * 5)}}>
              <div style={{width: 44, height: 44, borderRadius: 22, background: '#2d2f38', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9a9cab', fontWeight: 700}}>
                {r.n[0]}
              </div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 15, fontWeight: 700, color: '#e7e7ea'}}>{r.n}</div>
                <div style={{fontSize: 13, color: r.miss ? '#e0675a' : '#8d8f99', display: 'flex', gap: 5, alignItems: 'center'}}>
                  {r.miss && <PhoneMissed size={13} />}
                  {r.m}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const QUESTIONS = [
  {q: 'Асаба кім?', x: 70, y: 600, at: 117},
  {q: 'Баяншы бос па?', x: 560, y: 760, at: 129},
  {q: 'Әнші қанша тұрады?', x: 50, y: 1040, at: 141},
  {q: 'DJ нөмірі бар ма?', x: 520, y: 1290, at: 153},
];

const CloseUp: React.FC<{f: number}> = ({f}) => {
  const {fps} = useVideoConfig();
  const inP = prog(f, CUT - 4, CUT + 14, easeOut);
  const drift = prog(f, CUT, 180, easeInOut);
  return (
    <AbsoluteFill style={{opacity: inP}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 50% at 50% 40%, #2a1a26, #0b0813 75%)'}} />
      <Bokeh count={22} seed={9} minR={30} maxR={120} opacity={0.4} colors={[C.warm, '#ff9a5a', C.goldLight]} drift={0.15} />
      <div
        style={{
          position: 'absolute',
          left: 540 - 280,
          top: 560,
          transform: `scale(${1.12 - 0.12 * inP + 0.04 * drift}) rotate(${-5 + 2 * drift}deg) translateY(${30 - 30 * drift}px)`,
          transformOrigin: '280px 500px',
        }}
      >
        <Phone width={560} screenGlow={0.2} glare={0.2 + 0.3 * drift}>
          <ChaosScreen f={f - CUT} />
        </Phone>
        {/* hand */}
        <svg width={700} height={600} viewBox="0 0 700 600" style={{position: 'absolute', left: -120, top: 820}}>
          <path d="M 60 600 C 60 420 90 300 150 250 C 190 220 230 240 240 280 L 250 330 C 300 300 420 300 520 320 C 600 340 640 420 640 600 Z" fill="#100b10" />
          <path d="M 150 250 C 190 220 230 240 240 280" stroke={C.warm} strokeWidth="4" fill="none" opacity="0.5" />
        </svg>
      </div>
      {QUESTIONS.map((b, i) => {
        const s = spr(f, fps, b.at, 12, 0.6);
        if (f < b.at) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x,
              top: b.y + Math.sin((f - b.at) / 14 + i) * 6,
              transform: `scale(${s}) rotate(${i % 2 ? 3 : -3}deg)`,
              transformOrigin: 'center',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '18px 28px 18px 18px',
              borderRadius: 26,
              background: 'rgba(251,246,236,0.94)',
              boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{width: 44, height: 44, borderRadius: 22, background: C.navy900, color: C.goldLight, fontFamily: FONT.display, fontWeight: 900, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>?</div>
            <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 38, color: C.navy900, whiteSpace: 'nowrap'}}>{b.q}</div>
          </div>
        );
      })}
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

export const Scene1Problem: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#08060c'}}>
      {FOOTAGE.s1_family ? <Footage src={FOOTAGE.s1_family} until={CUT} /> : f < CUT + 4 && <WideShot f={f} />}
      {f >= CUT - 4 && <CloseUp f={f} />}
      {/* fade from black */}
      <AbsoluteFill style={{background: '#000', opacity: 1 - prog(f, 0, 14)}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,14,0.75) 0%, rgba(5,6,14,0.0) 34%)'}} />
      <Headline lines={[{text: 'ТОЙҒА АДАМ'}, {text: 'ІЗДЕП ЖҮРСІЗ БЕ?', gold: true}]} inAt={14} outAt={170} top={240} size={96} />
      <Grain />
    </AbsoluteFill>
  );
};
