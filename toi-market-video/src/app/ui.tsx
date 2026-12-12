import React from 'react';
import {Bell, ClipboardList, Home, MessageCircle, Search, Star, User} from 'lucide-react';
import {C, FONT} from '../theme';
import {LogoMark} from '../components/Logo';
import {rand} from '../lib/anim';

// ---------- TOI MARKET app design system (mockups) ----------
export const A = {
  bg: '#0A1128',
  surface: '#111B3D',
  card: '#16224A',
  card2: '#1C2A58',
  stroke: 'rgba(214,178,94,0.18)',
  strokeSoft: 'rgba(255,255,255,0.07)',
  text: C.white,
  muted: '#98A1BF',
  gold: C.gold,
  goldLight: C.goldLight,
  green: '#5FD08E',
  radius: 18,
} as const;

export const t = (size: number, weight = 500, color: string = A.text, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontSize: size,
  fontWeight: weight,
  color,
  lineHeight: 1.25,
  letterSpacing: '-0.005em',
  ...extra,
});

export const Screen: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(ellipse 90% 40% at 50% 0%, rgba(214,178,94,0.10), transparent 70%), ${A.bg}`,
      overflow: 'hidden',
      ...style,
    }}
  >
    {children}
  </div>
);

export const StatusBar: React.FC<{time?: string}> = ({time = '9:41'}) => (
  <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 30px 0 34px', zIndex: 5}}>
    <div style={t(16, 600)}>{time}</div>
    <div style={{display: 'flex', gap: 6, alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 2, alignItems: 'flex-end'}}>
        {[5, 7, 9, 11].map((h) => (
          <div key={h} style={{width: 3, height: h, borderRadius: 1, background: A.text}} />
        ))}
      </div>
      <svg width="16" height="12" viewBox="0 0 16 12">
        <path d="M8 11.5 L5.5 8.6 A3.6 3.6 0 0 1 10.5 8.6 Z M2.6 5.7 A7.6 7.6 0 0 1 13.4 5.7 L12 7.2 A5.6 5.6 0 0 0 4 7.2 Z M0 2.9 A11.4 11.4 0 0 1 16 2.9 L14.6 4.3 A9.5 9.5 0 0 0 1.4 4.3Z" fill={A.text} />
      </svg>
      <div style={{width: 25, height: 12, borderRadius: 4, border: `1.2px solid rgba(251,246,236,0.5)`, padding: 1.5}}>
        <div style={{width: '78%', height: '100%', borderRadius: 2, background: A.text}} />
      </div>
    </div>
  </div>
);

export const AppTopBar: React.FC<{title?: string}> = ({title}) => (
  <div style={{position: 'absolute', top: 58, left: 20, right: 20, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 9}}>
      <LogoMark size={30} id="topbar" />
      {title ? (
        <div style={t(20, 700)}>{title}</div>
      ) : (
        <div style={{fontFamily: FONT.serif, fontWeight: 700, fontSize: 21, letterSpacing: '0.12em', color: A.goldLight}}>TOI MARKET</div>
      )}
    </div>
    <div style={{width: 38, height: 38, borderRadius: 19, background: A.surface, border: `1px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
      <Bell size={18} color={A.text} strokeWidth={1.8} />
      <div style={{position: 'absolute', top: 8, right: 9, width: 7, height: 7, borderRadius: 4, background: A.gold}} />
    </div>
  </div>
);

const TABS = [
  {icon: Home, label: 'Басты'},
  {icon: Search, label: 'Іздеу'},
  {icon: ClipboardList, label: 'Тапсырыс'},
  {icon: MessageCircle, label: 'Хабарлар'},
  {icon: User, label: 'Профиль'},
];

export const TabBar: React.FC<{active?: number}> = ({active = 0}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 84,
      background: 'rgba(8,13,32,0.96)',
      borderTop: `1px solid ${A.strokeSoft}`,
      display: 'flex',
      justifyContent: 'space-around',
      paddingTop: 10,
      zIndex: 4,
    }}
  >
    {TABS.map(({icon: Icon, label}, i) => (
      <div key={label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 70}}>
        <Icon size={22} strokeWidth={1.8} color={i === active ? A.gold : A.muted} />
        <div style={t(10.5, 600, i === active ? A.gold : A.muted)}>{label}</div>
      </div>
    ))}
    <div style={{position: 'absolute', bottom: 8, left: '50%', marginLeft: -67, width: 134, height: 5, borderRadius: 3, background: 'rgba(251,246,236,0.85)'}} />
  </div>
);

export const Stars: React.FC<{value: number; size?: number}> = ({value, size = 12}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 4}}>
    <Star size={size} fill={A.gold} color={A.gold} />
    <div style={t(size + 1, 700)}>{value.toFixed(1)}</div>
  </div>
);

export const Chip: React.FC<{label: string; active?: boolean; small?: boolean}> = ({label, active, small}) => (
  <div
    style={{
      padding: small ? '5px 10px' : '8px 14px',
      borderRadius: 999,
      background: active ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` : A.surface,
      border: `1px solid ${active ? 'transparent' : A.strokeSoft}`,
      ...t(small ? 11 : 13, 600, active ? C.navy900 : A.text),
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </div>
);

export const Badge: React.FC<{label: string; tone?: 'gold' | 'green' | 'muted'}> = ({label, tone = 'gold'}) => {
  const bg = tone === 'gold' ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` : tone === 'green' ? 'rgba(95,208,142,0.16)' : 'rgba(255,255,255,0.08)';
  const col = tone === 'gold' ? C.navy900 : tone === 'green' ? A.green : A.muted;
  return <div style={{padding: '3px 8px', borderRadius: 6, background: bg, ...t(10, 800, col, {letterSpacing: '0.06em'})}}>{label}</div>;
};

/** Gold primary button. */
export const Button: React.FC<{label: React.ReactNode; done?: boolean; style?: React.CSSProperties}> = ({label, done, style}) => (
  <div
    style={{
      height: 52,
      borderRadius: 16,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      background: done ? 'rgba(95,208,142,0.16)' : `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 60%, ${C.goldDeep})`,
      border: done ? `1.5px solid ${A.green}` : 'none',
      ...t(16, 800, done ? A.green : C.navy900),
      boxShadow: done ? undefined : '0 8px 24px rgba(214,178,94,0.35)',
      ...style,
    }}
  >
    {label}
  </div>
);

// ---------- Illustrated portraits (placeholder profile photos) ----------
type PortraitKind = 'host-m' | 'host-f' | 'bayan' | 'dombra' | 'singer' | 'dj' | 'host-m2' | 'host-m3';

const SKIN = ['#C99A74', '#B9875F', '#D4A884', '#A87452'];
const BGS = [
  ['#2B3B78', '#141D42'],
  ['#5A3E2B', '#1E1730'],
  ['#2D4D63', '#101B33'],
  ['#4B2F55', '#151431'],
  ['#28485A', '#111A30'],
];

export const Portrait: React.FC<{kind: PortraitKind; size: number; seed?: number; radius?: number; ring?: boolean}> = ({kind, size, seed = 1, radius, ring}) => {
  const skin = SKIN[Math.floor(rand(seed) * SKIN.length)];
  const [b1, b2] = BGS[Math.floor(rand(seed + 4) * BGS.length)];
  const female = kind === 'host-f' || kind === 'singer';
  const suit = kind === 'dj' ? '#20242f' : kind === 'singer' ? '#7C2D3A' : kind === 'dombra' ? '#3B2A1E' : '#151a2c';
  const id = `pt-${kind}-${seed}-${size}`;
  return (
    <div style={{width: size, height: size, borderRadius: radius ?? size / 2, overflow: 'hidden', flex: 'none', boxShadow: ring ? `0 0 0 2px ${A.bg}, 0 0 0 3.5px ${A.gold}` : undefined}}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <defs>
          <radialGradient id={`${id}-bg`} cx="0.35" cy="0.25" r="0.9">
            <stop offset="0" stopColor={b1} />
            <stop offset="1" stopColor={b2} />
          </radialGradient>
          <linearGradient id={`${id}-sk`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={skin} />
            <stop offset="1" stopColor="#7d5638" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}-bg)`} />
        <circle cx="28" cy="22" r="20" fill="rgba(255,220,160,0.10)" />
        {/* shoulders / clothing */}
        <path d={female ? 'M14 100 C16 78 30 70 50 70 C70 70 84 78 86 100Z' : 'M8 100 C10 76 28 68 50 68 C72 68 90 76 92 100Z'} fill={suit} />
        {!female && kind !== 'dj' && kind !== 'dombra' && (
          <>
            <path d="M42 69 L50 84 L58 69 Z" fill="#f3eee2" />
            <path d="M48 72 L50 86 L52 72 Z" fill={kind === 'host-m2' ? '#8a1f2f' : C.goldDeep} />
          </>
        )}
        {kind === 'dombra' && <path d="M30 72 C40 80 60 80 70 72 L72 78 C60 86 40 86 28 78Z" fill={C.gold} opacity="0.7" />}
        {/* neck */}
        <rect x="43" y="56" width="14" height="15" rx="5" fill={`url(#${id}-sk)`} />
        {/* hair back for female */}
        {female && <path d="M28 44 C26 20 74 20 72 44 L74 74 C66 70 34 70 26 74Z" fill="#1b1210" />}
        {/* head */}
        <ellipse cx="50" cy="42" rx="16" ry="19" fill={`url(#${id}-sk)`} />
        {/* hair / headwear */}
        {female ? (
          <path d="M33 40 C33 22 67 22 67 40 C62 30 44 28 33 40Z" fill="#1b1210" />
        ) : kind === 'dombra' ? (
          <>
            <path d="M32 33 C34 14 66 14 68 33 Z" fill="#EDE6D3" />
            <path d="M30 34 L50 30 L70 34 L69 38 L50 33 L31 38Z" fill="#111" />
          </>
        ) : (
          <path d="M34 38 C33 22 67 22 66 38 C62 31 40 30 34 38Z" fill="#17110e" />
        )}
        {kind === 'dj' && (
          <>
            <path d="M31 40 C31 16 69 16 69 40" stroke="#0c0d12" strokeWidth="5" fill="none" />
            <rect x="26" y="36" width="9" height="14" rx="4" fill="#0c0d12" />
            <rect x="65" y="36" width="9" height="14" rx="4" fill="#0c0d12" />
          </>
        )}
        {kind === 'singer' && <circle cx="66" cy="58" r="2.5" fill={C.goldLight} />}
      </svg>
    </div>
  );
};

// ---------- Custom instrument icons (not available in icon sets) ----------
export const DombraIcon: React.FC<{size?: number; color?: string}> = ({size = 24, color = A.gold}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.2 20.8 C4.6 19.6 3.6 16.6 5.2 14.4 L13.4 6.4 L17.6 10.6 L9.6 18.8 C8.9 19.7 8.2 20.4 7.2 20.8Z" />
    <path d="M15.5 8.5 L20.5 3.5" />
    <path d="M19 2.6 L21.4 5" />
    <circle cx="8.6" cy="15.4" r="1.4" />
  </svg>
);

export const BayanIcon: React.FC<{size?: number; color?: string}> = ({size = 24, color = A.gold}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="6" width="5" height="12" rx="1.2" />
    <rect x="16.5" y="6" width="5" height="12" rx="1.2" />
    <path d="M7.5 7 L10 9 L12 7 L14 9 L16.5 7 M7.5 17 L10 15 L12 17 L14 15 L16.5 17 M10 9 L10 15 M14 9 L14 15" />
  </svg>
);

/** Small illustrated portfolio thumbnail (stage photo / video). */
export const PortfolioThumb: React.FC<{w: number; h: number; seed: number; video?: boolean}> = ({w, h, seed, video}) => {
  const hue = Math.floor(rand(seed) * 3);
  const warm = ['#6b3f1f', '#3a2a5e', '#204060'][hue];
  return (
    <div style={{width: w, height: h, borderRadius: 10, overflow: 'hidden', position: 'relative', flex: 'none', background: `linear-gradient(160deg, ${warm}, #0b1026)`}}>
      {Array.from({length: 5}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rand(seed * 10 + i) * w,
            top: rand(seed * 20 + i) * h * 0.6,
            width: 10 + rand(seed + i) * 14,
            height: 10 + rand(seed + i) * 14,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,200,120,0.8), transparent 70%)',
          }}
        />
      ))}
      <svg width={w} height={h} viewBox="0 0 100 70" preserveAspectRatio="xMidYMax meet" style={{position: 'absolute', bottom: 0, left: 0}}>
        <path d="M0 70 L0 56 C10 50 18 54 22 52 C26 44 30 44 33 52 C40 50 48 56 56 52 C60 44 66 44 68 52 C76 50 88 54 100 50 L100 70Z" fill="#05070f" />
        <circle cx="50" cy="30" r="6" fill="#05070f" />
        <path d="M42 56 C42 42 58 42 58 56Z" fill="#05070f" />
      </svg>
      {video && (
        <div style={{position: 'absolute', left: '50%', top: '42%', width: 22, height: 22, marginLeft: -11, marginTop: -11, borderRadius: 11, background: 'rgba(255,255,255,0.85)'}}>
          <div style={{position: 'absolute', left: 8.5, top: 6, borderLeft: '7px solid #0A1128', borderTop: '5px solid transparent', borderBottom: '5px solid transparent'}} />
        </div>
      )}
    </div>
  );
};
