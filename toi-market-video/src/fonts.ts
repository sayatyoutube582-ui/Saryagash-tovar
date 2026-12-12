import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// All fonts are bundled locally in public/fonts (Inter has full Kazakh Cyrillic + ₸).
const inter: [string, string][] = [
  ['400', 'Inter-Regular.otf'],
  ['500', 'Inter-Medium.otf'],
  ['600', 'Inter-SemiBold.otf'],
  ['700', 'Inter-Bold.otf'],
  ['800', 'Inter-ExtraBold.otf'],
];
const display: [string, string][] = [
  ['300', 'InterDisplay-Light.otf'],
  ['700', 'InterDisplay-Bold.otf'],
  ['800', 'InterDisplay-ExtraBold.otf'],
  ['900', 'InterDisplay-Black.otf'],
];

let loaded = false;
export const loadAllFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const [weight, file] of inter) {
    loadFont({family: 'Inter', url: staticFile(`fonts/${file}`), weight, format: 'opentype'});
  }
  for (const [weight, file] of display) {
    loadFont({family: 'Inter Display', url: staticFile(`fonts/${file}`), weight, format: 'opentype'});
  }
  // Cormorant Garamond: latin + cyrillic + cyrillic-ext subsets (wordmark / elegant accents)
  for (const w of ['500', '600', '700']) {
    for (const [subset, range] of [
      ['latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
      ['cyrillic', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'],
      ['cyrillic-ext', 'U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F'],
    ]) {
      loadFont({
        family: 'Cormorant Garamond',
        url: staticFile(`fonts/cormorant-garamond-${subset}-${w}-normal.woff2`),
        weight: w,
        format: 'woff2',
        unicodeRange: range,
      });
    }
  }
};
