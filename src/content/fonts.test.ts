import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { allFontMockupsHref, fontMockups, getFontMockup, type FontMockupId } from './fonts';

const expected = [
  {
    id: 'iosevka-charon-mono',
    name: 'Iosevka Charon Mono',
    googleFamily: 'Iosevka+Charon+Mono:wght@400;500;700',
    weights: '400 · 500 · 700',
  },
  {
    id: 'oxygen-mono',
    name: 'Oxygen Mono',
    googleFamily: 'Oxygen+Mono',
    weights: '400',
  },
  {
    id: 'space-mono',
    name: 'Space Mono',
    googleFamily: 'Space+Mono:wght@400;700',
    weights: '400 · 700',
  },
  {
    id: 'share-tech-mono',
    name: 'Share Tech Mono',
    googleFamily: 'Share+Tech+Mono',
    weights: '400',
  },
] as const;

describe('fontMockups catalog', () => {
  test('contains exactly the four expected families in order', () => {
    expect(fontMockups).toHaveLength(4);
    expect(fontMockups.map((font) => font.id)).toEqual(expected.map((font) => font.id));
  });

  test('every entry has a unique slug, display name, weight metadata and Google Fonts URL', () => {
    const slugs = new Set<string>();
    for (const [index, font] of fontMockups.entries()) {
      const reference = expected[index]!;
      expect(font.id).toBe(reference.id);
      expect(font.name).toBe(reference.name);
      expect(font.googleFamily).toBe(reference.googleFamily);
      expect(font.weights).toBe(reference.weights);
      expect(font.href).toBe(
        `https://fonts.googleapis.com/css2?family=${reference.googleFamily}&display=swap`,
      );
      expect(font.href.startsWith('https://fonts.googleapis.com/css2?family=')).toBe(true);
      expect(font.href.endsWith('&display=swap')).toBe(true);
      expect(slugs.has(font.id)).toBe(false);
      slugs.add(font.id);
    }
    expect(slugs.size).toBe(fontMockups.length);
  });

  test('allFontMockupsHref loads all four families in catalog order', () => {
    const families = expected.map((font) => `family=${font.googleFamily}`).join('&');
    expect(allFontMockupsHref).toBe(`https://fonts.googleapis.com/css2?${families}&display=swap`);
    for (const font of expected) {
      expect(allFontMockupsHref).toContain(`family=${font.googleFamily}`);
    }
  });

  test('getFontMockup resolves known ids and rejects unknown ids', () => {
    for (const font of expected) {
      const found = getFontMockup(font.id);
      expect(found).toBeDefined();
      expect(found!.id).toBe(font.id as FontMockupId);
      expect(found!.name).toBe(font.name);
    }
    expect(getFontMockup('not-a-font')).toBeUndefined();
    expect(getFontMockup('')).toBeUndefined();
  });
});

describe('font mockup typography tokens', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');

  test('defines font-synthesis none and one scoped token block per family', () => {
    expect(css).toMatch(/\[data-font-mockup\]\s*\{[^}]*font-synthesis:\s*none;/);

    for (const font of expected) {
      const block = new RegExp(`\\[data-font-mockup='${font.id}'\\]\\s*\\{([^}]*)\\}`).exec(css);
      expect(block, `missing CSS block for ${font.id}`).not.toBeNull();
      const body = block![1]!;
      expect(body).toMatch(
        new RegExp(`--font-display:\\s*'${font.name}',\\s*ui-monospace,\\s*monospace;`),
      );
      expect(body).toMatch(
        new RegExp(`--font-body:\\s*'${font.name}',\\s*ui-monospace,\\s*monospace;`),
      );
      expect(body).toMatch(
        new RegExp(`--font-mono:\\s*'${font.name}',\\s*ui-monospace,\\s*monospace;`),
      );
    }
  });

  test('scoped overrides come after :root tokens', () => {
    const rootIndex = css.indexOf(':root {');
    const scopedIndex = css.indexOf("[data-font-mockup='iosevka-charon-mono']");
    expect(rootIndex).toBeGreaterThan(-1);
    expect(scopedIndex).toBeGreaterThan(rootIndex);
  });
});

describe('font mockup chooser page fonts', () => {
  const source = readFileSync('src/pages/fonts/index.astro', 'utf8');
  const siteFontsHref =
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap';

  test('loads the production site fonts alongside the candidate families', () => {
    expect(source).toContain(siteFontsHref);
    expect(source).toMatch(/<link[^>]*href=\{siteFontsHref\}[^>]*rel="stylesheet"/);
    expect(source).toMatch(/<link[^>]*href=\{allFontMockupsHref\}[^>]*rel="stylesheet"/);
  });
});
