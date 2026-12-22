export type FontMockupId = 'iosevka-charon-mono' | 'oxygen-mono' | 'space-mono' | 'share-tech-mono';

export interface FontMockup {
  id: FontMockupId;
  name: string;
  googleFamily: string; // Google Fonts css2 query segment, e.g. 'Iosevka+Charon+Mono:wght@400;500;700'
  href: string; // https://fonts.googleapis.com/css2?family=<googleFamily>&display=swap
  weights: string; // human-readable list, e.g. '400 · 500 · 700'
}

const GOOGLE_FONTS_BASE = 'https://fonts.googleapis.com/css2';

function fontHref(googleFamily: string): string {
  return `${GOOGLE_FONTS_BASE}?family=${googleFamily}&display=swap`;
}

export const fontMockups: readonly FontMockup[] = [
  {
    id: 'iosevka-charon-mono',
    name: 'Iosevka Charon Mono',
    googleFamily: 'Iosevka+Charon+Mono:wght@400;500;700',
    href: fontHref('Iosevka+Charon+Mono:wght@400;500;700'),
    weights: '400 · 500 · 700',
  },
  {
    id: 'oxygen-mono',
    name: 'Oxygen Mono',
    googleFamily: 'Oxygen+Mono',
    href: fontHref('Oxygen+Mono'),
    weights: '400',
  },
  {
    id: 'space-mono',
    name: 'Space Mono',
    googleFamily: 'Space+Mono:wght@400;700',
    href: fontHref('Space+Mono:wght@400;700'),
    weights: '400 · 700',
  },
  {
    id: 'share-tech-mono',
    name: 'Share Tech Mono',
    googleFamily: 'Share+Tech+Mono',
    href: fontHref('Share+Tech+Mono'),
    weights: '400',
  },
];

export const allFontMockupsHref: string = `${GOOGLE_FONTS_BASE}?${fontMockups
  .map((font) => `family=${font.googleFamily}`)
  .join('&')}&display=swap`;

export function getFontMockup(id: string): FontMockup | undefined {
  return fontMockups.find((font) => font.id === id);
}
