// TOI MARKET brand + app design tokens.
// One source for the commercial and for the app mockups, so they stay consistent.

export const C = {
  navy950: '#050A1C',
  navy900: '#0A1128',
  navy850: '#0D1633',
  navy800: '#111C40',
  navy700: '#18264F',
  navy600: '#22336A',
  gold: '#D6B25E',
  goldLight: '#F3DB9A',
  goldDeep: '#A8823A',
  goldDark: '#6E5424',
  white: '#FBF6EC',
  muted: '#A3ABC6',
  muted2: '#6F7899',
  line: 'rgba(214,178,94,0.22)',
  success: '#6FCF97',
  warm: '#FFB866',
  ember: '#E0894A',
} as const;

export const GOLD_GRADIENT = `linear-gradient(100deg, ${C.goldDeep} 0%, ${C.goldLight} 38%, ${C.gold} 55%, ${C.goldLight} 72%, ${C.goldDeep} 100%)`;

export const FONT = {
  sans: '"Inter", system-ui, sans-serif',
  display: '"Inter Display", "Inter", system-ui, sans-serif',
  serif: '"Cormorant Garamond", Georgia, serif',
} as const;

// TikTok / Reels / Shorts safe area for 1080x1920 (keep key text inside)
export const SAFE = {top: 210, bottom: 1520, left: 72, right: 1008} as const;
