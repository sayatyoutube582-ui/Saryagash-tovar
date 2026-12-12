import React from 'react';
import {C} from '../theme';

/**
 * Cinematic back-lit silhouettes. Every figure is drawn in a local space where the
 * feet stand at y = 0 and the top of the head is near y = -900. Shapes use
 * `currentColor`, so the same geometry is drawn twice: a gold copy offset toward the
 * key light (rim light) and the dark body on top.
 */

type Pt = [number, number];
const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(' ');

export const Limb: React.FC<{p: Pt[]; w: number}> = ({p, w}) => (
  <polyline points={pts(p)} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

export const Hand: React.FC<{at: Pt; r?: number}> = ({at, r = 25}) => <circle cx={at[0]} cy={at[1]} r={r} fill="currentColor" />;

export const Head: React.FC<{x?: number; y?: number; tilt?: number; female?: boolean}> = ({x = 0, y = -830, tilt = 0, female}) => (
  <g transform={`rotate(${tilt} ${x} ${y + 40})`}>
    <rect x={x - 22} y={y + 30} width={44} height={70} rx={14} fill="currentColor" />
    <ellipse cx={x} cy={y} rx={female ? 46 : 50} ry={female ? 58 : 62} fill="currentColor" />
    {/* nose + chin profile hint keeps the silhouette human, not a ball */}
    <path d={`M ${x + 44} ${y - 6} L ${x + 58} ${y + 18} L ${x + 44} ${y + 24} Z`} fill="currentColor" />
    {female && <path d={`M ${x - 48} ${y - 10} C ${x - 70} ${y + 60} ${x - 60} ${y + 120} ${x - 30} ${y + 150} L ${x + 34} ${y + 150} C ${x + 52} ${y + 110} ${x + 52} ${y + 60} ${x + 46} ${y - 4} Z`} fill="currentColor" />}
  </g>
);

export const SuitTorso: React.FC<{sh?: number; waist?: number; bottom?: number}> = ({sh = 118, waist = 98, bottom = -380}) => (
  <path
    d={`M ${-sh} -718 C ${-sh - 14} -690 ${-sh - 10} -630 ${-waist - 20} -560 L ${-waist} ${bottom} L ${waist} ${bottom} L ${waist + 20} -560 C ${sh + 10} -630 ${sh + 14} -690 ${sh} -718 C ${sh * 0.6} -748 ${sh * 0.3} -752 0 -752 C ${-sh * 0.3} -752 ${-sh * 0.6} -748 ${-sh} -718 Z`}
    fill="currentColor"
  />
);

export const Legs: React.FC<{spread?: number}> = ({spread = 1}) => (
  <>
    <Limb p={[[-46, -400], [-50 * spread, -210], [-58 * spread, -24]]} w={70} />
    <Limb p={[[46, -400], [50 * spread, -210], [58 * spread, -24]]} w={70} />
    <ellipse cx={-70 * spread} cy={-14} rx={46} ry={16} fill="currentColor" />
    <ellipse cx={70 * spread} cy={-14} rx={46} ry={16} fill="currentColor" />
  </>
);

export const Kalpak: React.FC<{x?: number; y?: number}> = ({x = 0, y = -888}) => (
  <g>
    <path d={`M ${x - 50} ${y + 18} C ${x - 54} ${y - 50} ${x - 24} ${y - 96} ${x} ${y - 98} C ${x + 24} ${y - 96} ${x + 54} ${y - 50} ${x + 50} ${y + 18} Z`} fill="#ECE3CE" />
    <path d={`M ${x - 50} ${y - 30} C ${x - 20} ${y - 40} ${x + 20} ${y - 40} ${x + 50} ${y - 30}`} stroke={C.goldDeep} strokeWidth={3} fill="none" opacity={0.6} />
    <path d={`M ${x - 62} ${y + 22} L ${x - 4} ${y + 6} L ${x - 4} ${y + 30} L ${x - 60} ${y + 42} Z M ${x + 62} ${y + 22} L ${x + 4} ${y + 6} L ${x + 4} ${y + 30} L ${x + 60} ${y + 42} Z`} fill="#0d0d10" stroke={C.gold} strokeWidth={2} />
  </g>
);

/** Rim-lit wrapper: draws children as a gold offset copy, then as the dark figure. */
export const RimLit: React.FC<{children: React.ReactNode; dx?: number; dy?: number; rim?: string; body?: string; rimOpacity?: number; details?: React.ReactNode}> = ({
  children,
  dx = -6,
  dy = -3,
  rim = C.goldLight,
  body = '#070B1A',
  rimOpacity = 0.95,
  details,
}) => (
  <g>
    <g color={rim} opacity={rimOpacity} transform={`translate(${dx} ${dy})`}>
      {children}
    </g>
    <g color={body}>{children}</g>
    {details}
  </g>
);

// ------------------------------------------------------------------ Characters

/** Wedding host (асаба) with a microphone, open welcoming gesture. */
export const HostFigure: React.FC<{gesture?: number; rim?: string}> = ({gesture = 0, rim}) => {
  const g = Math.sin(gesture) * 18;
  return (
    <RimLit
      rim={rim}
      details={
        <>
          {/* shirt, tie and mic */}
          <path d="M -26 -748 L 0 -690 L 26 -748 Z" fill="#E9E2D0" />
          <path d="M -6 -740 L 0 -640 L 6 -740 Z" fill={C.goldDeep} />
          <rect x={70} y={-832} width={16} height={62} rx={7} fill="#1a1a1f" transform="rotate(-25 78 -800)" />
          <circle cx={92} cy={-838} r={15} fill="#2a2c35" stroke={C.gold} strokeWidth={2} />
        </>
      }
    >
      <Legs />
      <SuitTorso />
      <Limb p={[[112, -700], [176, -600], [86, -778]]} w={48} />
      <Hand at={[86, -778]} />
      <Limb p={[[-112, -700], [-212, -604 + g], [-302, -690 + g * 1.6]]} w={48} />
      <Hand at={[-302, -690 + g * 1.6]} />
      <Head tilt={-4} />
    </RimLit>
  );
};

/** Host looking at a phone (organising the team). */
export const HostWithPhone: React.FC<{rim?: string; screenGlow?: number}> = ({rim, screenGlow = 1}) => (
  <RimLit
    rim={rim}
    details={
      <>
        <path d="M -26 -748 L 0 -690 L 26 -748 Z" fill="#E9E2D0" />
        <path d="M -6 -740 L 0 -640 L 6 -740 Z" fill={C.goldDeep} />
        <rect x={-40} y={-640} width={58} height={104} rx={10} fill="#11131c" transform="rotate(-18 -10 -590)" />
        <rect x={-35} y={-634} width={48} height={92} rx={7} fill={C.goldLight} opacity={0.75 * screenGlow} transform="rotate(-18 -10 -590)" />
      </>
    }
  >
    <Legs />
    <SuitTorso />
    <Limb p={[[112, -700], [150, -560], [10, -600]]} w={48} />
    <Hand at={[10, -600]} />
    <Limb p={[[-112, -700], [-150, -560], [-40, -580]]} w={48} />
    <Hand at={[-40, -580]} />
    <Head tilt={12} />
  </RimLit>
);

/** Bayan (button accordion) player; `breath` animates the bellows. */
export const BayanPlayer: React.FC<{breath?: number; rim?: string}> = ({breath = 0, rim}) => {
  const w = 150 + Math.sin(breath) * 34; // bellows width
  const left = 40 - w;
  const folds = 9;
  return (
    <RimLit
      rim={rim}
      details={
        <g>
          {/* treble keyboard (right side) */}
          <rect x={40} y={-730} width={72} height={320} rx={10} fill="#3B0F17" stroke={C.gold} strokeWidth={3} />
          {Array.from({length: 7}).map((_, r) =>
            [0, 1, 2].map((c) => <circle key={`${r}-${c}`} cx={58 + c * 18} cy={-700 + r * 42 + (c % 2) * 18} r={6} fill="#F4EEDD" />),
          )}
          {/* bellows */}
          <rect x={left} y={-712} width={w} height={284} fill="#1a1012" />
          {Array.from({length: folds}).map((_, i) => (
            <rect key={i} x={left + (i * w) / folds} y={-712} width={4} height={284} fill={i % 2 ? C.goldDeep : '#e8dfcc'} opacity={0.8} />
          ))}
          {/* bass side (left) */}
          <rect x={left - 64} y={-736} width={68} height={332} rx={10} fill="#3B0F17" stroke={C.gold} strokeWidth={3} />
          <path d={`M ${left - 52} -700 L ${left - 8} -700 M ${left - 52} -660 L ${left - 8} -660 M ${left - 52} -460 L ${left - 8} -460`} stroke={C.gold} strokeWidth={2.5} />
        </g>
      }
    >
      <Legs />
      <SuitTorso />
      <Limb p={[[112, -700], [170, -560], [118, -560]]} w={48} />
      <Limb p={[[-112, -700], [-160, -600], [left - 50, -570]]} w={48} />
      <Head tilt={-8} />
    </RimLit>
  );
};

/** Dombra player in a chapan with a kalpak; `strum` animates the right hand. */
export const DombraPlayer: React.FC<{strum?: number; rim?: string}> = ({strum = 0, rim}) => {
  const s = Math.sin(strum) * 16;
  return (
    <RimLit
      rim={rim}
      details={
        <g>
          {/* chapan trim */}
          <path d="M -40 -748 L -18 -380 M 40 -748 L 18 -380" stroke={C.gold} strokeWidth={6} />
          {/* dombra: neck + pear body */}
          <g transform="rotate(47 -40 -520)">
            <rect x={-52} y={-1010} width={24} height={470} rx={8} fill="#5a3418" stroke="#2a170a" strokeWidth={2} />
            <rect x={-54} y={-1040} width={28} height={50} rx={8} fill="#3a200e" />
            <ellipse cx={-40} cy={-470} rx={78} ry={118} fill="#8A5326" stroke="#3a200e" strokeWidth={4} />
            <ellipse cx={-48} cy={-480} rx={50} ry={80} fill="#B0743A" opacity={0.45} />
            <line x1={-44} y1={-1000} x2={-44} y2={-380} stroke="#F6EBD0" strokeWidth={1.6} />
            <line x1={-36} y1={-1000} x2={-36} y2={-380} stroke="#F6EBD0" strokeWidth={1.6} />
            <rect x={-60} y={-400} width={40} height={10} rx={3} fill="#2a170a" />
          </g>
        </g>
      }
    >
      <Legs />
      {/* chapan: longer robe */}
      <path d="M -122 -718 C -140 -640 -150 -500 -160 -250 L 160 -250 C 150 -500 140 -640 122 -718 C 70 -752 -70 -752 -122 -718 Z" fill="currentColor" />
      <Limb p={[[-112, -700], [-180, -560], [-60 + s, -470 + s * 0.6]]} w={50} />
      <Hand at={[-60 + s, -470 + s * 0.6]} />
      <Limb p={[[112, -700], [215, -640], [232, -776]]} w={50} />
      <Hand at={[232, -776]} />
      <Head tilt={6} />
      <Kalpak />
    </RimLit>
  );
};

/** Singer in an evening dress with a handheld microphone. */
export const SingerFigure: React.FC<{sway?: number; rim?: string}> = ({sway = 0, rim}) => {
  const a = Math.sin(sway) * 14;
  return (
    <RimLit
      rim={rim}
      details={
        <>
          <circle cx={58} cy={-806} r={14} fill="#2a2c35" stroke={C.gold} strokeWidth={2} />
          {/* sequins */}
          {Array.from({length: 18}).map((_, i) => (
            <circle key={i} cx={-100 + ((i * 47) % 200)} cy={-600 + ((i * 83) % 560)} r={2.4} fill={C.goldLight} opacity={0.4 + 0.5 * Math.abs(Math.sin(sway * 2 + i))} />
          ))}
        </>
      }
    >
      {/* dress */}
      <path d="M -92 -712 C -104 -650 -84 -580 -62 -520 C -120 -360 -170 -150 -180 0 L 180 0 C 170 -150 120 -360 62 -520 C 84 -580 104 -650 92 -712 C 50 -738 -50 -738 -92 -712 Z" fill="currentColor" />
      <Limb p={[[86, -700], [130, -620], [58, -780]]} w={40} />
      <Hand at={[58, -780]} r={21} />
      <Limb p={[[-86, -700], [-180, -620 + a], [-262, -660 + a * 2]]} w={38} />
      <Hand at={[-262, -660 + a * 2]} r={20} />
      <Head female tilt={-6} />
    </RimLit>
  );
};

/** DJ behind the decks with headphones. */
export const DJFigure: React.FC<{beat?: number; rim?: string}> = ({beat = 0, rim}) => {
  const bob = Math.abs(Math.sin(beat)) * 10;
  const scratch = Math.sin(beat * 2) * 22;
  return (
    <g>
      <g transform={`translate(0 ${bob})`}>
        <RimLit rim={rim} details={<path d="M -56 -880 C -56 -960 56 -960 56 -880" stroke="#0a0a0d" strokeWidth={14} fill="none" />}>
          <SuitTorso sh={124} waist={104} />
          <Limb p={[[112, -700], [182, -780], [64, -846]]} w={48} />
          <Hand at={[64, -846]} />
          <Limb p={[[-112, -700], [-190, -560], [-150 + scratch, -455]]} w={48} />
          <Hand at={[-150 + scratch, -455]} />
          <Head tilt={8} />
          <rect x={-66} y={-860} width={24} height={50} rx={10} fill="currentColor" />
          <rect x={44} y={-860} width={24} height={50} rx={10} fill="currentColor" />
        </RimLit>
      </g>
      {/* decks */}
      <rect x={-330} y={-440} width={660} height={440} rx={14} fill="#0a0d1c" />
      <rect x={-330} y={-440} width={660} height={26} rx={8} fill="#141a33" />
      <rect x={-300} y={-300} width={600} height={6} rx={3} fill={C.gold} opacity={0.4 + 0.6 * Math.abs(Math.sin(beat))} />
      {[-180, 180].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-452} rx={110} ry={24} fill="#0f1326" stroke="#2c3555" strokeWidth={3} />
          <ellipse cx={x} cy={-452} rx={30} ry={7} fill={C.gold} opacity={0.8} />
        </g>
      ))}
      <rect x={-50} y={-470} width={100} height={36} rx={6} fill="#151b35" stroke={C.gold} strokeWidth={1.5} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={-270 + i * 48} y={-240} width={30} height={10} rx={3} fill={i % 3 === 0 ? C.goldLight : '#26305a'} opacity={0.5 + 0.5 * Math.abs(Math.sin(beat + i))} />
      ))}
    </g>
  );
};

/** Seated bust (table hides the legs): used in the family scene. */
export const SeatedBust: React.FC<{
  headwear?: 'scarf' | 'takiya' | 'none' | 'hair';
  tilt?: number;
  armL?: Pt[];
  armR?: Pt[];
  rim?: string;
  dress?: string;
  scale?: number;
  details?: React.ReactNode;
}> = ({headwear = 'none', tilt = 0, armL = [[-112, -700], [-150, -560], [-70, -500]], armR = [[112, -700], [150, -560], [70, -500]], rim, details}) => (
  <RimLit
    rim={rim}
    details={
      <>
        {headwear === 'scarf' && (
          <path d="M -60 -850 C -64 -920 -20 -905 0 -905 C 30 -905 70 -910 62 -840 C 58 -800 50 -780 30 -760 L -30 -760 C -50 -780 -60 -800 -60 -850 Z" fill="#7E2433" stroke={C.gold} strokeWidth={2.5} transform={`rotate(${tilt} 0 -790)`} />
        )}
        {headwear === 'takiya' && <path d="M -46 -872 C -40 -912 40 -912 46 -872 Z" fill="#141826" stroke={C.gold} strokeWidth={2} transform={`rotate(${tilt} 0 -790)`} />}
        {details}
      </>
    }
  >
    <SuitTorso bottom={-430} />
    <Limb p={armL} w={46} />
    <Limb p={armR} w={46} />
    <Hand at={armL[armL.length - 1]} r={22} />
    <Hand at={armR[armR.length - 1]} r={22} />
    <Head tilt={tilt} female={headwear === 'hair'} />
  </RimLit>
);

/** Tus kiiz – embroidered wall carpet, a signature of the Kazakh home. */
export const TusKiiz: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg width={w} height={h} viewBox="0 0 400 280">
    <rect width="400" height="280" rx="6" fill="#5A1520" />
    <rect x="12" y="12" width="376" height="256" fill="none" stroke={C.gold} strokeWidth="3" opacity="0.8" />
    <rect x="26" y="26" width="348" height="228" fill="#3D0E16" stroke={C.goldDeep} strokeWidth="2" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${100 + i * 100} 140)`}>
        <path d="M0 -70 L60 0 L0 70 L-60 0 Z" fill="none" stroke={C.gold} strokeWidth="3" opacity="0.85" />
        <path d="M0 30 C0 10 -6 0 -18 -4 C-30 -8 -38 0 -36 10 C-34 18 -24 18 -22 12 M0 30 C0 10 6 0 18 -4 C30 -8 38 0 36 10 C34 18 24 18 22 12" stroke={C.goldLight} strokeWidth="3" fill="none" />
        <path d="M0 -30 C0 -10 -6 0 -18 4 C-30 8 -38 0 -36 -10 C-34 -18 -24 -18 -22 -12 M0 -30 C0 -10 6 0 18 4 C30 8 38 0 36 -10 C34 -18 24 -18 22 -12" stroke={C.goldLight} strokeWidth="3" fill="none" />
      </g>
    ))}
    {Array.from({length: 20}).map((_, i) => (
      <path key={i} d={`M ${20 + i * 19} 268 L ${20 + i * 19} 280`} stroke={C.gold} strokeWidth="3" />
    ))}
  </svg>
);
