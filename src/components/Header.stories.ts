import type { Lang, SiteContent } from '../content/site';
import { content } from '../content/site';
import { MODES, PALETTES, THEME_CHANGE_EVENT, type ThemePalette } from '../scripts/theme';
import { expect, screen, userEvent, within } from 'storybook/test';
import Header from './Header.astro';
import {
  darkGlobals,
  desktopGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectNoOverlaps,
  expectPalette,
  expectViewport,
  expectVisible,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const scriptWaits = new WeakMap<HTMLScriptElement, Promise<void>>();
let scriptObserver: MutationObserver | undefined;

function matchesComponentScript(script: HTMLScriptElement): boolean {
  return script.type === 'module' && script.src.includes('Header.astro');
}

function trackComponentScript(script: HTMLScriptElement): Promise<void> {
  const existing = scriptWaits.get(script);
  if (existing) {
    return existing;
  }
  const wait = new Promise<void>((resolve, reject) => {
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener(
      'error',
      () => reject(new Error('Header component script failed to load')),
      { once: true },
    );
  });
  scriptWaits.set(script, wait);
  return wait;
}

function observeComponentScripts(): void {
  if (typeof MutationObserver === 'undefined') {
    return;
  }
  if (!scriptObserver) {
    scriptObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of Array.from(mutation.addedNodes)) {
          const scripts =
            node instanceof HTMLScriptElement
              ? [node]
              : node instanceof Element
                ? Array.from(node.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
                : [];
          for (const script of scripts) {
            if (matchesComponentScript(script)) {
              trackComponentScript(script);
            }
          }
        }
      }
    });
  }
  scriptObserver.observe(document.documentElement, { childList: true, subtree: true });
}

async function waitForComponentScripts(): Promise<void> {
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
  ).filter(matchesComponentScript);
  await Promise.all(scripts.map((script) => trackComponentScript(script)));
}

let restoreMatchMedia: (() => void) | undefined;
let setPrefersDark: ((matches: boolean) => void) | undefined;

function mockPrefersColorScheme(): void {
  const originalMatchMedia = window.matchMedia.bind(window);
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  let matches = false;
  const media = {
    get matches() {
      return matches;
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;
  window.matchMedia = ((query: string) =>
    query === '(prefers-color-scheme: dark)'
      ? media
      : originalMatchMedia(query)) as typeof window.matchMedia;
  setPrefersDark = (next) => {
    matches = next;
    const event = { matches: next, media: media.media } as MediaQueryListEvent;
    for (const listener of listeners) {
      listener(event);
    }
  };
  restoreMatchMedia = () => {
    window.matchMedia = originalMatchMedia;
    setPrefersDark = undefined;
    restoreMatchMedia = undefined;
  };
}

let restoreDesktopQuery: (() => void) | undefined;
let setDesktopMatches: ((matches: boolean) => void) | undefined;

function mockDesktopQuery(): void {
  const originalMatchMedia = window.matchMedia.bind(window);
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  let matches = false;
  const media = {
    get matches() {
      return matches;
    },
    media: '(min-width: 760px)',
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;
  window.matchMedia = ((query: string) =>
    query === '(min-width: 760px)' ? media : originalMatchMedia(query)) as typeof window.matchMedia;
  setDesktopMatches = (next) => {
    matches = next;
    const event = { matches: next, media: media.media } as MediaQueryListEvent;
    for (const listener of listeners) {
      listener(event);
    }
  };
  restoreDesktopQuery = () => {
    window.matchMedia = originalMatchMedia;
    setDesktopMatches = undefined;
    restoreDesktopQuery = undefined;
  };
}

const meta = {
  title: 'Components/Header',
  component: Header,
  args: { lang: 'en' as Lang },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
  beforeEach: () => {
    observeComponentScripts();
  },
  afterEach: async () => {
    await waitForComponentScripts();
  },
};

export default meta;

export const English = {
  args: { lang: 'en' as Lang },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
};

function headerParts(lang: Lang = 'en') {
  const t = content[lang];
  const header = screen.getByRole('banner');
  const inner = header.querySelector<HTMLElement>('.site-header-inner');
  const tools = header.querySelector<HTMLElement>('.site-tools');
  const langSwitch = header.querySelector<HTMLElement>('.lang-switch');
  const trigger = header.querySelector<HTMLButtonElement>('.theme-trigger');
  const panel = header.querySelector<HTMLElement>('.theme-panel');
  if (!inner || !tools || !langSwitch || !trigger || !panel) {
    throw new Error('Header is missing its layout or theme picker elements');
  }
  const brand = within(header).getByRole('link', { name: 'Vitor Misumi' });
  const nav = within(header).getByRole('navigation', { name: t.nav.navLabel });
  const links = within(nav).getAllByRole('link');
  const langLinks = Array.from(langSwitch.querySelectorAll<HTMLAnchorElement>('a'));
  return { t, header, inner, brand, nav, links, langSwitch, langLinks, tools, trigger, panel };
}

function mobileMenuParts() {
  const header = screen.getByRole('banner');
  const inner = header.querySelector<HTMLElement>('.site-header-inner');
  const menu = header.querySelector<HTMLElement>('.site-menu');
  const toggle = header.querySelector<HTMLButtonElement>('.menu-toggle');
  const trigger = header.querySelector<HTMLButtonElement>('.theme-trigger');
  const panel = header.querySelector<HTMLElement>('.theme-panel');
  const brand = header.querySelector<HTMLAnchorElement>('.brand');
  const nav = header.querySelector<HTMLElement>('.site-nav');
  if (!inner || !menu || !toggle || !trigger || !panel || !brand || !nav) {
    throw new Error('Header is missing its mobile layout elements');
  }
  const navLinks = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'));
  const langLinks = Array.from(menu.querySelectorAll<HTMLAnchorElement>('.lang-switch a'));
  return { header, inner, menu, toggle, trigger, panel, brand, nav, navLinks, langLinks };
}

function expectSquareTarget(element: HTMLElement, label: string): DOMRect {
  const rect = element.getBoundingClientRect();
  expect(Math.abs(rect.width - 44), `${label} is 44px wide`).toBeLessThanOrEqual(1);
  expect(Math.abs(rect.height - 44), `${label} is 44px tall`).toBeLessThanOrEqual(1);
  return rect;
}

function expectMenuState(open: boolean): void {
  const { header, menu, toggle } = mobileMenuParts();
  expect(toggle, 'menu toggle aria-expanded').toHaveAttribute('aria-expanded', String(open));
  if (open) {
    expect(header, 'header has the open menu class').toHaveClass('is-menu-open');
    expectVisible(menu);
  } else {
    expect(header, 'header has no open menu class').not.toHaveClass('is-menu-open');
    expect(getComputedStyle(menu).display, 'closed menu display').toBe('none');
    expect(menu.getClientRects().length, 'closed menu has no layout boxes').toBe(0);
  }
}

function expectMobileMenuOpenLayout(t: SiteContent): void {
  const { header, menu, toggle, navLinks, langLinks } = mobileMenuParts();
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(header).toHaveClass('is-menu-open');
  expectVisible(menu);
  expectVisibleInViewport(menu);

  expect(navLinks.map((link) => link.textContent?.trim())).toEqual([
    t.nav.work,
    t.nav.services,
    t.nav.about,
    t.nav.contact,
  ]);
  for (const link of navLinks) {
    expectVisible(link);
    expectVisibleInViewport(link);
    const rect = link.getBoundingClientRect();
    expect(
      rect.height,
      `menu link ${link.textContent?.trim()} row height is at least 48px`,
    ).toBeGreaterThanOrEqual(48 - 1);
  }

  expect(langLinks.map((link) => link.textContent?.trim())).toEqual(['EN', 'PT']);
  for (const link of langLinks) {
    expectVisibleInViewport(link);
    expectSquareTarget(link, `language link ${link.textContent?.trim()}`);
  }

  const headerRect = header.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  expect(menuRect.top, 'menu panel opens below the header row').toBeGreaterThanOrEqual(
    headerRect.bottom - 1,
  );
  expect(menuRect.left, 'menu panel left edge fits viewport').toBeGreaterThanOrEqual(-1);
  expect(menuRect.right, 'menu panel right edge fits viewport').toBeLessThanOrEqual(
    window.innerWidth + 1,
  );
  expect(menuRect.bottom, 'menu panel bottom edge fits viewport').toBeLessThanOrEqual(
    window.innerHeight + 1,
  );
  expectNoHorizontalOverflow();
}

function radio(panel: HTMLElement, name: string, value: string): HTMLInputElement {
  const input = panel.querySelector<HTMLInputElement>(
    `input[type="radio"][name="${name}"][value="${value}"]`,
  );
  if (!input) {
    throw new Error(`Missing theme radio ${name}=${value}`);
  }
  return input;
}

const paletteAccents: Record<ThemePalette, { light: string; dark: string }> = {
  bone: { light: '#1f4a3a', dark: '#8fc0a9' },
  grey: { light: '#363b3f', dark: '#c0c7cc' },
  blueprint: { light: '#1f4f80', dark: '#8cb8e0' },
  copper: { light: '#91431e', dark: '#e0a273' },
};

const paletteSwatches: Record<
  ThemePalette,
  {
    lightBg: string;
    lightText: string;
    lightAccent: string;
    darkBg: string;
    darkText: string;
    darkAccent: string;
  }
> = {
  bone: {
    lightBg: '#f3f1e8',
    lightText: '#1f1e18',
    lightAccent: '#1f4a3a',
    darkBg: '#1b1916',
    darkText: '#ece7dc',
    darkAccent: '#8fc0a9',
  },
  grey: {
    lightBg: '#f0f1f2',
    lightText: '#1b1e20',
    lightAccent: '#363b3f',
    darkBg: '#141618',
    darkText: '#e6e9eb',
    darkAccent: '#c0c7cc',
  },
  blueprint: {
    lightBg: '#eef1f4',
    lightText: '#15202b',
    lightAccent: '#1f4f80',
    darkBg: '#12171d',
    darkText: '#e6edf3',
    darkAccent: '#8cb8e0',
  },
  copper: {
    lightBg: '#f3f0ea',
    lightText: '#241f19',
    lightAccent: '#91431e',
    darkBg: '#171513',
    darkText: '#ebe6de',
    darkAccent: '#e0a273',
  },
};

function hexToRgb(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255})`;
}

function expectAccent(palette: ThemePalette, mode: 'light' | 'dark'): void {
  const root = document.documentElement;
  expect(
    getComputedStyle(root).getPropertyValue('--accent').trim(),
    `${palette} ${mode} --accent token`,
  ).toBe(paletteAccents[palette][mode]);
}

function expectSwatch(palette: ThemePalette, panel: HTMLElement): void {
  const label = radio(panel, 'theme-palette', palette).closest<HTMLElement>('label');
  if (!label) {
    throw new Error(`Missing palette option label for ${palette}`);
  }
  const swatch = paletteSwatches[palette];
  const style = getComputedStyle(label);
  const checks: Array<[string, string, string]> = [
    ['--swatch-light-bg', swatch.lightBg, 'light swatch bg'],
    ['--swatch-light-text', swatch.lightText, 'light swatch text'],
    ['--swatch-light-accent', swatch.lightAccent, 'light swatch accent'],
    ['--swatch-dark-bg', swatch.darkBg, 'dark swatch bg'],
    ['--swatch-dark-text', swatch.darkText, 'dark swatch text'],
    ['--swatch-dark-accent', swatch.darkAccent, 'dark swatch accent'],
  ];
  for (const [property, expected, description] of checks) {
    expect(style.getPropertyValue(property).trim(), `${palette} ${description}`).toBe(expected);
  }
}

function expectVisibleSwatch(
  palette: ThemePalette,
  mode: 'light' | 'dark',
  panel: HTMLElement,
): void {
  const label = radio(panel, 'theme-palette', palette).closest<HTMLElement>('label');
  if (!label) {
    throw new Error(`Missing palette option label for ${palette}`);
  }
  const tile = label.querySelector<HTMLElement>('.theme-swatch');
  if (!tile) {
    throw new Error(`Missing palette swatch tile for ${palette}`);
  }
  const swatch = paletteSwatches[palette];
  const bg = mode === 'light' ? swatch.lightBg : swatch.darkBg;
  const text = mode === 'light' ? swatch.lightText : swatch.darkText;
  const accent = mode === 'light' ? swatch.lightAccent : swatch.darkAccent;
  expect(getComputedStyle(tile).backgroundColor, `${palette} ${mode} tile bg`).toBe(hexToRgb(bg));
  expect(
    getComputedStyle(tile, '::before').backgroundColor,
    `${palette} ${mode} tile text line`,
  ).toBe(hexToRgb(text));
  expect(
    getComputedStyle(tile, '::after').backgroundColor,
    `${palette} ${mode} tile accent bar`,
  ).toBe(hexToRgb(accent));
}

function expectAllVisibleSwatches(mode: 'light' | 'dark', panel: HTMLElement): void {
  for (const palette of PALETTES) {
    expectVisibleSwatch(palette, mode, panel);
  }
}

function expectSingleLine(element: HTMLElement, label: string): void {
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects()).filter(
    (rect) => rect.width > 0 && rect.height > 0,
  );
  expect(rects.length, `${label} has text rects`).toBeGreaterThan(0);
  const lineTops = new Set(rects.map((rect) => Math.round(rect.top)));
  expect(lineTops.size, `${label} stays on one line`).toBe(1);
}

function optionLabelSpan(option: HTMLElement): HTMLElement {
  const spans = option.querySelectorAll<HTMLElement>('span');
  const span = spans[spans.length - 1];
  if (!span) {
    throw new Error('Theme option is missing its label text');
  }
  return span;
}

function expectTriggerGeometry(trigger: HTMLElement): DOMRect {
  const rect = trigger.getBoundingClientRect();
  expect(
    Math.abs(rect.width - 33.6),
    'theme trigger keeps the old toggle pill width',
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(rect.height - 27.2),
    'theme trigger keeps the old toggle pill height',
  ).toBeLessThanOrEqual(1);
  return rect;
}

function expectPanelWithinViewport(panel: HTMLElement): DOMRect {
  const rect = panel.getBoundingClientRect();
  expect(rect.width, 'open panel has width').toBeGreaterThan(0);
  expect(rect.height, 'open panel has height').toBeGreaterThan(0);
  expect(rect.left, 'open panel left edge fits viewport').toBeGreaterThanOrEqual(-1);
  expect(rect.right, 'open panel right edge fits viewport').toBeLessThanOrEqual(
    window.innerWidth + 1,
  );
  expect(rect.top, 'open panel top edge fits viewport').toBeGreaterThanOrEqual(-1);
  expect(rect.bottom, 'open panel bottom edge fits viewport').toBeLessThanOrEqual(
    window.innerHeight + 1,
  );
  return rect;
}

function expectFullWidthHeaderBorder(header: HTMLElement, inner: HTMLElement): void {
  const headerRect = header.getBoundingClientRect();
  const headerStyle = getComputedStyle(header);
  const innerStyle = getComputedStyle(inner);

  expect(parseFloat(headerStyle.borderBottomWidth), 'site header bottom border is 1px').toBeCloseTo(
    1,
    1,
  );
  expect(headerStyle.borderBottomStyle, 'site header bottom border is solid').toBe('solid');
  expect(innerStyle.borderBottomStyle, 'site header inner has no bottom border').toBe('none');
  expect(
    parseFloat(innerStyle.borderBottomWidth),
    'site header inner bottom border width is 0',
  ).toBe(0);
  expect(headerRect.left, 'header border starts at viewport left').toBeCloseTo(0, 0);
  expect(
    Math.abs(headerRect.width - window.innerWidth),
    'header border spans the viewport width',
  ).toBeLessThanOrEqual(1);
}

function expectSingleRowHeader(lang: Lang = 'en') {
  const { t, header, inner, brand, nav, links, langSwitch, langLinks, tools, trigger } =
    headerParts(lang);

  expectNoHorizontalOverflow();
  expectVisibleInViewport(header);
  expectVisibleInViewport(brand);
  expectVisibleInViewport(nav);
  expectVisibleInViewport(langSwitch);
  expectVisibleInViewport(tools);
  for (const link of links) {
    expectVisibleInViewport(link);
  }
  for (const link of langLinks) {
    expectVisibleInViewport(link);
  }
  expect(links.map((link) => link.textContent)).toEqual([
    t.nav.work,
    t.nav.services,
    t.nav.about,
    t.nav.contact,
  ]);
  expect(langLinks.map((link) => link.textContent?.trim())).toEqual(['EN', 'PT']);

  expectNoOverlaps([brand, nav, langSwitch, tools], 'header items');

  const headerRect = header.getBoundingClientRect();
  const innerRect = inner.getBoundingClientRect();
  const innerStyle = getComputedStyle(inner);
  const contentLeft =
    innerRect.left + parseFloat(innerStyle.borderLeftWidth) + parseFloat(innerStyle.paddingLeft);
  const contentRight =
    innerRect.right - parseFloat(innerStyle.borderRightWidth) - parseFloat(innerStyle.paddingRight);
  const headerCenter = headerRect.left + headerRect.width / 2;

  const brandRect = brand.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  const langRect = langSwitch.getBoundingClientRect();
  const toolsRect = tools.getBoundingClientRect();
  const triggerRect = trigger.getBoundingClientRect();

  const centers = [brandRect, navRect, langRect, toolsRect].map(
    (rect) => rect.top + rect.height / 2,
  );
  const spread = Math.max(...centers) - Math.min(...centers);
  expect(spread, 'brand, nav and right controls share one row').toBeLessThanOrEqual(2);

  expect(
    Math.abs(brandRect.left - contentLeft),
    'brand aligns left in the header',
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(toolsRect.right - contentRight),
    'right controls align to the right edge of header content',
  ).toBeLessThanOrEqual(1);
  expect(brandRect.right, 'brand stays left of nav').toBeLessThan(navRect.left);
  expect(navRect.right, 'nav stays left of the right controls').toBeLessThan(langRect.left);
  expect(langRect.left, 'language switch sits in the right header cluster').toBeGreaterThan(
    headerCenter,
  );

  const navCenter = navRect.left + navRect.width / 2;
  expect(
    Math.abs(navCenter - headerCenter),
    'navigation is horizontally centered in the header',
  ).toBeLessThanOrEqual(1);

  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const langGap = triggerRect.left - langRect.right;
  expect(langGap, 'language switch sits left of the theme trigger').toBeGreaterThan(0);
  expect(
    Math.abs(langGap - rem),
    'language switch keeps a ~1rem gap to the theme trigger',
  ).toBeLessThanOrEqual(1);

  expectGridColumns(inner, 3);
  expectFullWidthHeaderBorder(header, inner);
  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    await waitForComponentScripts();
    expectNoHorizontalOverflow();

    const t = content.en;
    const { header, inner, menu, toggle, trigger, brand, navLinks } = mobileMenuParts();

    expectVisibleInViewport(header);
    expectVisibleInViewport(brand);
    expectVisibleInViewport(trigger);
    expectVisibleInViewport(toggle);

    expect(getComputedStyle(inner).flexWrap, 'mobile header stays on one row').toBe('nowrap');
    const innerRect = inner.getBoundingClientRect();
    expect(innerRect.height, 'mobile header row height fits 44px controls').toBeGreaterThanOrEqual(
      44,
    );
    const headerRect = header.getBoundingClientRect();
    const headerBorder = parseFloat(getComputedStyle(header).borderBottomWidth);
    expect(headerRect.height, 'mobile header total height stays 56px').toBeCloseTo(56, 0);
    expect(
      Math.abs(innerRect.height - (56 - headerBorder)),
      'mobile header row height accounts for the header border',
    ).toBeLessThanOrEqual(1);

    const brandRect = brand.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const toggleRect = toggle.getBoundingClientRect();
    const centers = [brandRect, triggerRect, toggleRect].map((rect) => rect.top + rect.height / 2);
    const spread = Math.max(...centers) - Math.min(...centers);
    expect(spread, 'brand, theme trigger and menu toggle share the top row').toBeLessThanOrEqual(2);
    expect(triggerRect.left, 'theme trigger sits after brand').toBeGreaterThanOrEqual(
      brandRect.right - 1,
    );
    expect(toggleRect.left, 'menu toggle sits after theme trigger').toBeGreaterThanOrEqual(
      triggerRect.right - 1,
    );
    expect(toggleRect.right, 'menu toggle stays inside the viewport').toBeLessThanOrEqual(
      window.innerWidth + 1,
    );

    expectSquareTarget(trigger, 'mobile theme trigger');
    expectSquareTarget(toggle, 'mobile menu toggle');
    expect(
      getComputedStyle(trigger).borderRadius,
      'mobile theme trigger border radius is 2px',
    ).toBe('2px');
    expect(
      getComputedStyle(trigger).borderRadius,
      'mobile theme trigger matches the menu toggle border radius',
    ).toBe(getComputedStyle(toggle).borderRadius);

    expect(toggle).toHaveAttribute('aria-label', t.nav.menu);
    expect(toggle).toHaveAttribute('aria-controls', menu.id);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(header).not.toHaveClass('is-menu-open');
    expect(getComputedStyle(menu).display, 'mobile menu is closed by default').toBe('none');
    expect(menu.getClientRects().length, 'closed mobile menu has no layout boxes').toBe(0);

    expect(navLinks.map((link) => link.textContent?.trim())).toEqual([
      t.nav.work,
      t.nav.services,
      t.nav.about,
      t.nav.contact,
    ]);
    expect(menu.querySelectorAll('.site-nav a')).toHaveLength(4);
    expect(menu.querySelectorAll('.lang-switch a')).toHaveLength(2);

    expectNoHorizontalOverflow();
  },
};

export const MobileMenuOpen = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    await waitForComponentScripts();
    expectNoHorizontalOverflow();

    const t = content.en;
    const { toggle, trigger, panel, navLinks } = mobileMenuParts();

    await userEvent.click(toggle);
    expect(document.activeElement, 'opening the menu keeps focus on the toggle').toBe(toggle);
    expectMenuState(true);
    expectMobileMenuOpenLayout(t);

    await userEvent.tab();
    expect(document.activeElement, 'Tab from the toggle reaches the first menu link').toBe(
      navLinks[0],
    );

    // Anchor navigation would leave the test page; prevent it while keeping the click.
    navLinks[0].addEventListener('click', (event) => event.preventDefault(), { once: true });
    await userEvent.click(navLinks[0]);
    expectMenuState(false);

    await userEvent.click(toggle);
    expectMenuState(true);
    navLinks[0].focus();
    await userEvent.keyboard('{Escape}');
    expectMenuState(false);
    expect(document.activeElement, 'Escape returns focus to the menu toggle').toBe(toggle);

    await userEvent.click(toggle);
    expectMenuState(true);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expectMenuState(false);

    await userEvent.click(toggle);
    expectMenuState(true);
    await userEvent.click(toggle);
    expectMenuState(false);

    await userEvent.click(toggle);
    expectMenuState(true);
    await userEvent.click(trigger);
    expectMenuState(false);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('hidden');
    expectVisible(panel);

    await userEvent.click(toggle);
    expectMenuState(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('hidden');
    expectNoHorizontalOverflow();
  },
};

export const MobileMenuBreakpointReset = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  beforeEach: () => {
    mockDesktopQuery();
  },
  afterEach: () => {
    restoreDesktopQuery?.();
  },
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    await waitForComponentScripts();

    const { toggle } = mobileMenuParts();
    await userEvent.click(toggle);
    expectMenuState(true);

    if (!setDesktopMatches) {
      throw new Error('matchMedia mock was not installed');
    }
    setDesktopMatches(true);
    expectMenuState(false);

    setDesktopMatches(false);
    expectMenuState(false);
  },
};

export const MobileMenuOpenPtBr = {
  args: { lang: 'pt' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    await waitForComponentScripts();
    expectNoHorizontalOverflow();

    const t = content.pt;
    const { toggle, trigger } = mobileMenuParts();
    expectSquareTarget(trigger, 'pt-BR mobile theme trigger');
    expectSquareTarget(toggle, 'pt-BR mobile menu toggle');
    expect(toggle).toHaveAttribute('aria-label', t.nav.menu);

    await userEvent.click(toggle);
    expectMenuState(true);
    expectMobileMenuOpenLayout(t);
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectSingleRowHeader('en');
  },
};

export const TabletPtBr = {
  args: { lang: 'pt' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectSingleRowHeader('pt');
  },
};

export const Desktop = {
  args: { lang: 'en' as Lang },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectSingleRowHeader('en');
  },
};

export const DesktopPtBr = {
  args: { lang: 'pt' as Lang },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectSingleRowHeader('pt');
  },
};

export const DefaultOpen = {
  args: { lang: 'en' as Lang },
  beforeEach: () => {
    const root = document.documentElement;
    root.dataset.mode = 'system';
    root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.palette = 'bone';
  },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForComponentScripts();

    const t = content.en;
    const { header, trigger, panel } = headerParts();
    const root = document.documentElement;

    expect(root.dataset.mode, 'default mode is system').toBe('system');
    expect(root.dataset.palette, 'default palette is bone').toBe('bone');
    expect(
      localStorage.getItem('vm-theme'),
      'initial sync does not write theme storage',
    ).toBeNull();
    expect(
      localStorage.getItem('vm-palette'),
      'initial sync does not write palette storage',
    ).toBeNull();

    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveAttribute('aria-label', t.theme.label);
    expect(trigger).toHaveAttribute('title', t.theme.label);
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('role', 'dialog');
    expect(panel).toHaveAttribute('aria-label', t.theme.panelLabel);
    expect(panel).toHaveAttribute('hidden');
    expect(panel.id).toMatch(/^theme-panel-en-[a-z0-9]+$/);

    const icon = trigger.querySelector('svg');
    if (!icon) {
      throw new Error('Theme trigger is missing its palette icon');
    }
    expect(icon).toHaveAttribute('width', '14');
    expect(icon).toHaveAttribute('height', '14');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('focusable', 'false');
    expectTriggerGeometry(trigger);
    expect(
      getComputedStyle(trigger).borderRadius,
      'desktop theme trigger border radius is 2px',
    ).toBe('2px');

    const groups = Array.from(panel.querySelectorAll<HTMLFieldSetElement>('fieldset.theme-group'));
    expect(groups, 'mode and color scheme fieldsets').toHaveLength(2);
    expect(groups.map((group) => group.querySelector('legend')?.textContent?.trim())).toEqual([
      t.theme.modeLabel,
      t.theme.schemeLabel,
    ]);

    const modeOptions = groups[0].querySelector<HTMLElement>('.theme-mode-options');
    const schemeOptions = groups[1].querySelector<HTMLElement>('.theme-scheme-options');
    if (!modeOptions || !schemeOptions) {
      throw new Error('Theme picker is missing its option groups');
    }

    const modeInputs = Array.from(
      modeOptions.querySelectorAll<HTMLInputElement>('input[type="radio"][name="theme-mode"]'),
    );
    expect(modeInputs.map((input) => input.value)).toEqual([...MODES]);
    for (const mode of MODES) {
      const input = radio(panel, 'theme-mode', mode);
      expect(input.checked, `${mode} mode radio state`).toBe(mode === 'system');
      expect(input.closest('label')?.textContent?.trim()).toBe(t.theme.modes[mode]);
      expect(within(panel).getByRole('radio', { name: t.theme.modes[mode], hidden: true })).toBe(
        input,
      );
    }

    const schemeInputs = Array.from(
      schemeOptions.querySelectorAll<HTMLInputElement>('input[type="radio"][name="theme-palette"]'),
    );
    expect(schemeInputs.map((input) => input.value)).toEqual([...PALETTES]);
    for (const palette of PALETTES) {
      const input = radio(panel, 'theme-palette', palette);
      const label = input.closest<HTMLElement>('label');
      expect(input.checked, `${palette} palette radio state`).toBe(palette === 'bone');
      expect(label).toHaveClass('theme-scheme-option');
      expect(label).toHaveAttribute('data-palette', palette);
      expect(label?.textContent?.trim()).toBe(t.theme.schemes[palette]);
      expect(label?.querySelectorAll('.theme-swatch')).toHaveLength(1);
      expect(label?.querySelectorAll('.theme-swatch-half')).toHaveLength(0);
      expectSwatch(palette, panel);
      expect(
        within(panel).getByRole('radio', { name: t.theme.schemes[palette], hidden: true }),
      ).toBe(input);
    }
    expectAllVisibleSwatches(root.dataset.theme === 'dark' ? 'dark' : 'light', panel);

    const triggerBefore = trigger.getBoundingClientRect();
    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('hidden');
    expect(document.activeElement, 'trigger keeps focus when opening').toBe(trigger);
    const triggerAfter = trigger.getBoundingClientRect();
    expect(Math.abs(triggerAfter.width - triggerBefore.width)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(triggerAfter.height - triggerBefore.height)).toBeLessThanOrEqual(0.5);
    expectTriggerGeometry(trigger);

    expectVisible(panel);
    expect(within(header).getByRole('dialog', { name: t.theme.panelLabel })).toBe(panel);
    const panelRect = expectPanelWithinViewport(panel);
    expect(panelRect.top, 'panel opens below the trigger').toBeGreaterThanOrEqual(
      triggerAfter.bottom - 1,
    );
    expectNoHorizontalOverflow();
  },
};

export const KeyboardAndOutside = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForComponentScripts();

    const { trigger, panel } = headerParts();
    const root = document.documentElement;

    expect(panel).toHaveAttribute('hidden');
    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.tab({ shift: true });
    await userEvent.tab();
    expect(document.activeElement, 'keyboard tab returns focus to the trigger').toBe(trigger);
    expect(trigger.matches(':focus-visible'), 'keyboard-focused trigger shows :focus-visible').toBe(
      true,
    );
    const triggerStyle = getComputedStyle(trigger);
    expect(triggerStyle.outlineStyle, 'focused trigger outline style').not.toBe('none');
    expect(parseFloat(triggerStyle.outlineWidth), 'focused trigger outline width').toBeGreaterThan(
      0,
    );

    const checkedMode = radio(panel, 'theme-mode', 'light');
    const checkedScheme = radio(panel, 'theme-palette', 'bone');
    trigger.focus();
    await userEvent.tab();
    expect(document.activeElement, 'tab reaches the checked mode radio').toBe(checkedMode);
    await userEvent.keyboard('{ArrowRight}');
    expect(root.dataset.mode, 'arrow key selects the next mode').toBe('dark');
    expect(radio(panel, 'theme-mode', 'dark').checked).toBe(true);
    expect(localStorage.getItem('vm-theme')).toBe('dark');
    expect(panel).not.toHaveAttribute('hidden');

    await userEvent.keyboard('{ArrowLeft}');
    expect(root.dataset.mode, 'arrow key selects the previous mode').toBe('light');
    expect(checkedMode.checked).toBe(true);

    await userEvent.tab();
    expect(document.activeElement, 'tab reaches the checked palette radio').toBe(checkedScheme);
    await userEvent.keyboard('{ArrowRight}');
    expect(root.dataset.palette, 'arrow key selects the next palette').toBe('grey');
    expect(radio(panel, 'theme-palette', 'grey').checked).toBe(true);
    expect(localStorage.getItem('vm-palette')).toBe('grey');
    expectPalette('grey', 'light');
    expect(panel).not.toHaveAttribute('hidden');

    await userEvent.keyboard('{Escape}');
    expect(panel, 'Escape closes the panel').toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement, 'Escape returns focus to the trigger').toBe(trigger);

    await userEvent.keyboard('{Enter}');
    expect(panel, 'keyboard activation reopens the panel').not.toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(panel, 'outside pointerdown closes the panel').toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');
    await userEvent.click(trigger);
    expect(panel, 'trigger click toggles the panel closed').toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const ModePersistenceAndSystem = {
  args: { lang: 'en' as Lang },
  beforeEach: () => {
    mockPrefersColorScheme();
  },
  afterEach: () => {
    restoreMatchMedia?.();
  },
  play: async () => {
    await settleLayout();
    await waitForComponentScripts();

    if (!setPrefersDark) {
      throw new Error('matchMedia mock was not installed');
    }
    const { trigger, panel } = headerParts();
    const root = document.documentElement;

    expect(root.dataset.mode, 'story starts in light mode').toBe('light');
    expect(root.dataset.theme, 'story starts in light theme').toBe('light');
    expect(root.dataset.palette).toBe('bone');

    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');

    await userEvent.click(radio(panel, 'theme-mode', 'dark'));
    expect(root.dataset.mode).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem('vm-theme')).toBe('dark');
    expectPalette('bone', 'dark');
    expectAllVisibleSwatches('dark', panel);
    expect(panel, 'panel stays open while selecting a mode').not.toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(radio(panel, 'theme-mode', 'light'));
    expect(root.dataset.mode).toBe('light');
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem('vm-theme')).toBe('light');
    expectPalette('bone', 'light');
    expectAllVisibleSwatches('light', panel);

    setPrefersDark(true);
    expect(root.dataset.theme, 'explicit light mode ignores OS changes').toBe('light');
    expectPalette('bone', 'light');
    expectAllVisibleSwatches('light', panel);

    await userEvent.click(radio(panel, 'theme-mode', 'system'));
    expect(root.dataset.mode).toBe('system');
    expect(localStorage.getItem('vm-theme')).toBe('system');
    expect(root.dataset.theme, 'system mode uses current OS preference').toBe('dark');
    expectPalette('bone', 'dark');
    expectAllVisibleSwatches('dark', panel);

    setPrefersDark(false);
    expect(root.dataset.theme, 'system mode follows live OS light change').toBe('light');
    expectPalette('bone', 'light');
    expectAllVisibleSwatches('light', panel);

    setPrefersDark(true);
    expect(root.dataset.theme, 'system mode follows live OS dark change').toBe('dark');
    expectPalette('bone', 'dark');
    expectAllVisibleSwatches('dark', panel);
    expect(panel).not.toHaveAttribute('hidden');
  },
};

export const SchemePersistence = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    await waitForComponentScripts();

    const { trigger, panel } = headerParts();
    const root = document.documentElement;

    expect(root.dataset.mode).toBe('light');
    expect(root.dataset.palette).toBe('bone');
    await userEvent.click(trigger);

    const order: ThemePalette[] = ['grey', 'blueprint', 'copper', 'bone'];
    for (const palette of order) {
      await userEvent.click(radio(panel, 'theme-palette', palette));
      expect(root.dataset.palette).toBe(palette);
      expect(localStorage.getItem('vm-palette')).toBe(palette);
      expect(root.dataset.theme, 'palette change keeps current mode').toBe('light');
      expectPalette(palette, 'light');
      expectAccent(palette, 'light');
      expectSwatch(palette, panel);
      expectVisibleSwatch(palette, 'light', panel);
      expect(radio(panel, 'theme-palette', palette).checked).toBe(true);
      expect(panel, 'panel stays open while selecting a scheme').not.toHaveAttribute('hidden');
    }
    expect(
      localStorage.getItem('vm-theme'),
      'palette changes do not write theme storage',
    ).toBeNull();
  },
};

export const AllSchemes = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    await waitForComponentScripts();

    const { trigger, panel } = headerParts();
    const root = document.documentElement;
    await userEvent.click(trigger);

    // Move off the default palette so selecting bone fires a change event.
    await userEvent.click(radio(panel, 'theme-palette', 'copper'));

    const palettes: ThemePalette[] = ['bone', 'grey', 'blueprint', 'copper'];
    for (const palette of palettes) {
      await userEvent.click(radio(panel, 'theme-palette', palette));
      expect(root.dataset.palette).toBe(palette);
      expectSwatch(palette, panel);
      for (const mode of ['dark', 'light'] as const) {
        await userEvent.click(radio(panel, 'theme-mode', mode));
        expect(root.dataset.mode, `${palette} ${mode} data-mode`).toBe(mode);
        expect(root.dataset.theme, `${palette} ${mode} data-theme`).toBe(mode);
        expectPalette(palette, mode);
        expectAccent(palette, mode);
        expectAllVisibleSwatches(mode, panel);
        expect(localStorage.getItem('vm-theme')).toBe(mode);
        expect(localStorage.getItem('vm-palette')).toBe(palette);
        expect(panel, 'panel stays open through the matrix').not.toHaveAttribute('hidden');
      }
    }
  },
};

export const PaletteToolbar = {
  args: { lang: 'en' as Lang },
  globals: { ...darkGlobals, palette: 'copper' },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForComponentScripts();

    const { trigger, panel } = headerParts();
    const root = document.documentElement;

    expect(root.dataset.theme, 'dark global sets data-theme').toBe('dark');
    expect(root.dataset.mode, 'dark global sets data-mode').toBe('dark');
    expect(root.dataset.palette, 'palette global sets data-palette').toBe('copper');
    expectPalette('copper', 'dark');
    expectAccent('copper', 'dark');
    expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(23, 21, 19)');
    expect(radio(panel, 'theme-mode', 'dark').checked, 'dark radio synced').toBe(true);
    expect(radio(panel, 'theme-palette', 'copper').checked, 'copper radio synced').toBe(true);
    expectTriggerGeometry(trigger);

    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');
    expectVisible(panel);
    expectPanelWithinViewport(panel);
    expectAllVisibleSwatches('dark', panel);
    expectNoHorizontalOverflow();
  },
};

export const ExternalThemeSync = {
  args: { lang: 'en' as Lang },
  beforeEach: () => {
    const root = document.documentElement;
    root.dataset.mode = 'light';
    root.dataset.theme = 'light';
    root.dataset.palette = 'bone';
    try {
      localStorage.removeItem('vm-theme');
      localStorage.removeItem('vm-palette');
    } catch {
      // Storage may be unavailable; the story still applies the theme.
    }
  },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForComponentScripts();

    const { panel } = headerParts();
    const root = document.documentElement;

    expect(radio(panel, 'theme-mode', 'light').checked, 'light radio starts checked').toBe(true);
    expect(radio(panel, 'theme-palette', 'bone').checked, 'bone radio starts checked').toBe(true);

    root.dataset.mode = 'dark';
    root.dataset.theme = 'dark';
    root.dataset.palette = 'grey';
    document.dispatchEvent(new Event(THEME_CHANGE_EVENT));

    expect(radio(panel, 'theme-mode', 'dark').checked, 'dark radio synced from event').toBe(true);
    expect(radio(panel, 'theme-palette', 'grey').checked, 'grey radio synced from event').toBe(
      true,
    );
    expect(localStorage.getItem('vm-theme'), 'event does not write theme storage').toBeNull();
    expect(localStorage.getItem('vm-palette'), 'event does not write palette storage').toBeNull();
  },
};

export const MobileThemePanel = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectNoHorizontalOverflow();
    await waitForComponentScripts();

    const { menu, toggle, trigger, panel } = mobileMenuParts();
    expect(panel).toHaveAttribute('hidden');
    expectSquareTarget(trigger, 'mobile theme trigger');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(getComputedStyle(menu).display, 'mobile menu stays closed').toBe('none');

    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(getComputedStyle(menu).display, 'mobile menu stays closed with theme open').toBe('none');
    expectVisible(panel);
    expectVisibleInViewport(panel);
    const panelRect = expectPanelWithinViewport(panel);
    const triggerRect = trigger.getBoundingClientRect();
    expect(panelRect.top, 'mobile panel opens below the trigger').toBeGreaterThanOrEqual(
      triggerRect.bottom - 1,
    );
    expect(panelRect.width, 'mobile panel stays bounded to viewport width').toBeLessThanOrEqual(
      window.innerWidth,
    );
    for (const option of Array.from(
      panel.querySelectorAll<HTMLElement>('.theme-mode-option, .theme-scheme-option'),
    )) {
      expect(
        option.getBoundingClientRect().height,
        'mobile theme option row is at least 44px tall',
      ).toBeGreaterThanOrEqual(43.5);
    }
    expectNoHorizontalOverflow();
  },
};

export const MobileThemePanelPtBr = {
  args: { lang: 'pt' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectNoHorizontalOverflow();
    await waitForComponentScripts();

    const t = content.pt;
    const { menu, toggle, trigger, panel } = mobileMenuParts();
    expect(panel).toHaveAttribute('hidden');
    expectSquareTarget(trigger, 'pt-BR mobile theme trigger');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(getComputedStyle(menu).display, 'pt-BR mobile menu stays closed').toBe('none');

    await userEvent.click(trigger);
    expect(panel).not.toHaveAttribute('hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(getComputedStyle(menu).display, 'pt-BR mobile menu stays closed with theme open').toBe(
      'none',
    );
    expectVisible(panel);
    expectVisibleInViewport(panel);
    for (const option of Array.from(
      panel.querySelectorAll<HTMLElement>('.theme-mode-option, .theme-scheme-option'),
    )) {
      expect(
        option.getBoundingClientRect().height,
        'pt-BR mobile theme option row is at least 44px tall',
      ).toBeGreaterThanOrEqual(43.5);
    }
    const panelRect = expectPanelWithinViewport(panel);
    expect(
      panelRect.width,
      'pt-BR mobile panel stays bounded to viewport width',
    ).toBeLessThanOrEqual(window.innerWidth);
    const panelStyle = getComputedStyle(panel);
    const contentLeft =
      panelRect.left + parseFloat(panelStyle.borderLeftWidth) + parseFloat(panelStyle.paddingLeft);
    const contentRight =
      panelRect.right -
      parseFloat(panelStyle.borderRightWidth) -
      parseFloat(panelStyle.paddingRight);

    const modeOptions = Array.from(panel.querySelectorAll<HTMLElement>('.theme-mode-option'));
    expect(modeOptions.map((option) => option.textContent?.trim())).toEqual(
      MODES.map((mode) => t.theme.modes[mode]),
    );
    const modeTops = modeOptions.map((option) => Math.round(option.getBoundingClientRect().top));
    expect(
      Math.max(...modeTops) - Math.min(...modeTops),
      'pt-BR mode options share one row',
    ).toBeLessThanOrEqual(1);
    for (const [index, option] of modeOptions.entries()) {
      const expectedLabel = t.theme.modes[MODES[index]!];
      const text = optionLabelSpan(option);
      expectSingleLine(text, `pt-BR mode ${expectedLabel}`);
      const textStyle = getComputedStyle(text);
      expect(textStyle.whiteSpace, `pt-BR mode ${expectedLabel} white-space`).toBe('nowrap');
      expect(textStyle.overflowWrap, `pt-BR mode ${expectedLabel} overflow-wrap`).toBe('normal');
      expect(
        text.scrollWidth,
        `pt-BR mode ${expectedLabel} fits without clipping`,
      ).toBeLessThanOrEqual(text.clientWidth + 1);
      const optionRect = option.getBoundingClientRect();
      expect(
        optionRect.left,
        `pt-BR mode ${expectedLabel} left edge fits panel`,
      ).toBeGreaterThanOrEqual(contentLeft - 1);
      expect(
        optionRect.right,
        `pt-BR mode ${expectedLabel} right edge fits panel`,
      ).toBeLessThanOrEqual(contentRight + 1);
    }

    const schemeOptions = Array.from(panel.querySelectorAll<HTMLElement>('.theme-scheme-option'));
    expect(schemeOptions.map((option) => optionLabelSpan(option).textContent?.trim())).toEqual(
      PALETTES.map((palette) => t.theme.schemes[palette]),
    );
    for (const [index, option] of schemeOptions.entries()) {
      const expectedLabel = t.theme.schemes[PALETTES[index]!];
      expectSingleLine(optionLabelSpan(option), `pt-BR scheme ${expectedLabel}`);
      const optionRect = option.getBoundingClientRect();
      expect(
        optionRect.left,
        `pt-BR scheme ${expectedLabel} left edge fits panel`,
      ).toBeGreaterThanOrEqual(contentLeft - 1);
      expect(
        optionRect.right,
        `pt-BR scheme ${expectedLabel} right edge fits panel`,
      ).toBeLessThanOrEqual(contentRight + 1);
    }

    expectNoHorizontalOverflow();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForComponentScripts();
    expectDarkTheme();
    expectSingleRowHeader('en');

    const { t, header, trigger, panel } = headerParts();

    expect(trigger).toHaveAttribute('aria-label', t.theme.label);
    expect(trigger).toHaveAttribute('title', t.theme.label);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('hidden');
    expect(within(header).getByRole('button', { name: t.theme.label })).toBe(trigger);
    expect(radio(panel, 'theme-mode', 'dark').checked, 'dark radio synced').toBe(true);
    expect(radio(panel, 'theme-palette', 'bone').checked, 'bone radio synced').toBe(true);
    expectTriggerGeometry(trigger);

    expectNoHorizontalOverflow();
  },
};
