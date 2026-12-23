import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import astroConfig from '../../astro.config.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function read(relativePath: string): string {
  return readFileSync(resolve(ROOT, relativePath), 'utf8');
}

interface FontFamilyConfig {
  name: string;
  cssVariable: string;
  provider: { name: string };
  weights: Array<string | number>;
  styles: string[];
  subsets: string[];
  fallbacks: string[];
}

interface CssRule {
  selector: string;
  body: string;
}

function cssRules(css: string): CssRule[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: CssRule[] = [];

  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    rules.push({
      selector: match[1]!.trim().replace(/\s+/g, ' '),
      body: match[2]!,
    });
  }

  return rules;
}

function cssRule(css: string, selector: string): string {
  const rule = cssRules(css).find((entry) => entry.selector === selector);
  expect(rule, `CSS rule ${selector}`).toBeDefined();
  return rule?.body ?? '';
}

function expectCssDeclaration(
  rule: string,
  declaration: string,
  value: string,
  label: string,
): void {
  const escapedDeclaration = declaration.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  expect(rule, `${label} ${declaration}`).toMatch(
    new RegExp(`${escapedDeclaration}:\\s*${escapedValue}\\s*;`),
  );
}

function expectFontComponent(source: string, file: string): void {
  expect(source, `${file} imports Font from astro:assets`).toMatch(
    /import\s*\{\s*Font\s*\}\s*from\s*['"]astro:assets['"]\s*;/,
  );

  for (const cssVariable of ['--font-space-grotesk', '--font-share-tech-mono']) {
    expect(source, `${file} renders preloaded ${cssVariable}`).toMatch(
      new RegExp(`<Font\\b[^>]*cssVariable=["']${cssVariable}["'][^>]*\\bpreload\\b[^>]*\\/>`),
    );
  }

  expect(source, `${file} has no external font links`).not.toMatch(
    /fonts\.(?:googleapis|gstatic)\.com/,
  );
}

describe('Astro font provider configuration', () => {
  test('configures the display and mono families through Google Fonts', () => {
    const fonts = (astroConfig as { fonts?: FontFamilyConfig[] }).fonts ?? [];

    expect(fonts).toHaveLength(2);
    expect(fonts[0]).toMatchObject({
      name: 'Space Grotesk',
      cssVariable: '--font-space-grotesk',
      weights: [600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['sans-serif'],
    });
    expect(fonts[0]?.provider.name).toBe('google');
    expect(fonts[1]).toMatchObject({
      name: 'Share Tech Mono',
      cssVariable: '--font-share-tech-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    });
    expect(fonts[1]?.provider.name).toBe('google');
  });
});

describe('production pages typography', () => {
  test.each(['src/layouts/BaseLayout.astro', 'src/pages/404.astro'])(
    '%s imports and preloads both Astro Font components without external font links',
    (file) => {
      expectFontComponent(read(file), file);
    },
  );
});

describe('global typography styles', () => {
  const css = read('src/styles/global.css');

  test('aliases semantic font tokens to generated Astro font variables', () => {
    const root = cssRule(css, ':root');
    expectCssDeclaration(
      root,
      '--font-display',
      "var(--font-space-grotesk, 'Space Grotesk', system-ui, sans-serif)",
      ':root',
    );
    expectCssDeclaration(
      root,
      '--font-body',
      "var(--font-share-tech-mono, 'Share Tech Mono', ui-monospace, monospace)",
      ':root',
    );
    expectCssDeclaration(
      root,
      '--font-mono',
      "var(--font-share-tech-mono, 'Share Tech Mono', ui-monospace, monospace)",
      ':root',
    );
  });

  test('uses the display font at weight 600 for buttons', () => {
    const rule = cssRule(css, '.btn');
    expectCssDeclaration(rule, 'font-family', 'var(--font-display)', '.btn');
    expectCssDeclaration(rule, 'font-weight', '600', '.btn');
  });

  test('keeps mono-only selectors at weight 400', () => {
    for (const selector of [
      '.brand',
      '.footer-brand',
      '.contact-social',
      '.not-found-brand',
      '.not-found-code',
    ]) {
      expectCssDeclaration(cssRule(css, selector), 'font-weight', '400', selector);
    }

    for (const { selector, body } of cssRules(css)) {
      if (!/font-family:\s*var\(--font-mono\)/.test(body)) continue;
      const weight = body.match(/font-weight:\s*([^;]+);/);
      if (weight) {
        expect(weight[1]!.trim(), `${selector} mono font weight`).toBe('400');
      }
    }
  });

  test('uses readable body line-heights', () => {
    const expected: Array<[string, string]> = [
      ['body', '1.65'],
      ['.hero-lead', '1.65'],
      ['.section-intro', '1.7'],
      ['.work-desc', '1.55'],
      ['.service-summary', '1.65'],
      ['.about-paragraph', '1.7'],
      ['.contact-note', '1.7'],
      ['.form-input', '1.6'],
      ['.hero-work-caption', '1.5'],
      ['.hero-device-caption', '1.5'],
      ['.not-found-text', '1.7'],
    ];

    for (const [selector, value] of expected) {
      expectCssDeclaration(cssRule(css, selector), 'line-height', value, selector);
    }
  });

  test('removes the font mockup styles', () => {
    expect(css).not.toContain('data-font-mockup');
  });
});

describe('Storybook preview fonts', () => {
  test('imports the two-family fallback stylesheet before global styles', () => {
    const previewCss = read('.storybook/preview.css');

    expect(previewCss).toContain(
      "@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Space+Grotesk:wght@600;700&display=swap');",
    );
    expect(previewCss).toContain("@import '../src/styles/global.css';");
  });
});
