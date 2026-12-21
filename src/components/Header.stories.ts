import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import Header from './Header.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectNoHorizontalOverflow,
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
                ? Array.from(
                    node.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
                  )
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

function headerParts() {
  const t = content.en;
  const header = screen.getByRole('banner');
  const inner = header.querySelector<HTMLElement>('.site-header-inner');
  const tools = header.querySelector<HTMLElement>('.site-tools');
  const toggle = header.querySelector<HTMLButtonElement>('.theme-toggle');
  if (!inner || !tools || !toggle) {
    throw new Error('Header is missing its layout or theme toggle elements');
  }
  const brand = within(header).getByRole('link', { name: 'Vitor Misumi' });
  const nav = within(header).getByRole('navigation', { name: t.nav.navLabel });
  const links = within(nav).getAllByRole('link');
  return { t, header, inner, brand, nav, links, tools, toggle };
}

function expectSingleRowHeader() {
  const { t, header, inner, brand, nav, links, tools } = headerParts();

  expectNoHorizontalOverflow();
  expectVisibleInViewport(header);
  expectVisibleInViewport(brand);
  expectVisibleInViewport(nav);
  expectVisibleInViewport(tools);
  for (const link of links) {
    expectVisibleInViewport(link);
  }
  expect(links.map((link) => link.textContent)).toEqual([
    t.nav.work,
    t.nav.services,
    t.nav.about,
    t.nav.contact,
  ]);

  expect(getComputedStyle(inner).flexWrap, 'header stays on one flex line').toBe('nowrap');

  const brandRect = brand.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  const toolsRect = tools.getBoundingClientRect();
  const centers = [brandRect, navRect, toolsRect].map((rect) => rect.top + rect.height / 2);
  const spread = Math.max(...centers) - Math.min(...centers);
  expect(spread, 'brand, nav and tools are centered on one row').toBeLessThanOrEqual(2);
  expect(navRect.left, 'nav sits after brand').toBeGreaterThanOrEqual(brandRect.right - 1);
  expect(toolsRect.left, 'tools sit after nav').toBeGreaterThanOrEqual(navRect.right - 1);
  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectNoHorizontalOverflow();

    const { t, header, inner, brand, nav, links, tools } = headerParts();

    expectVisibleInViewport(header);
    expectVisibleInViewport(brand);
    expectVisibleInViewport(tools);
    expectVisibleInViewport(nav);
    expect(links.map((link) => link.textContent)).toEqual([
      t.nav.work,
      t.nav.services,
      t.nav.about,
      t.nav.contact,
    ]);
    for (const link of links) {
      expectVisible(link);
    }
    expectVisibleInViewport(links[0]);

    expect(getComputedStyle(inner).flexWrap, 'mobile header wraps rows').toBe('wrap');

    const brandRect = brand.getBoundingClientRect();
    const toolsRect = tools.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const brandCenter = brandRect.top + brandRect.height / 2;
    const toolsCenter = toolsRect.top + toolsRect.height / 2;
    expect(
      Math.abs(brandCenter - toolsCenter),
      'brand and tools share the top row',
    ).toBeLessThanOrEqual(2);
    expect(
      navRect.top,
      'nav wraps below brand and tools',
    ).toBeGreaterThanOrEqual(Math.max(brandRect.bottom, toolsRect.bottom) - 1);

    const innerRect = inner.getBoundingClientRect();
    expect(navRect.left, 'nav stays inside header content').toBeGreaterThanOrEqual(
      innerRect.left - 1,
    );
    expect(navRect.right, 'nav stays inside header content').toBeLessThanOrEqual(
      innerRect.right + 1,
    );

    const navStyle = getComputedStyle(nav);
    expect(navStyle.flexWrap, 'nav keeps links on one scrollable line').toBe('nowrap');
    expect(['auto', 'scroll'], 'nav can scroll horizontally when needed').toContain(
      navStyle.overflowX,
    );

    if (nav.scrollWidth > nav.clientWidth + 1) {
      const previous = nav.scrollLeft;
      nav.scrollLeft = nav.scrollWidth;
      expect(nav.scrollLeft, 'overflowing nav can scroll to its end').toBeGreaterThan(0);
      nav.scrollLeft = previous;
    }

    expectNoHorizontalOverflow();
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectSingleRowHeader();
  },
};

export const ThemeToggle = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const t = content.en;
    const { header, toggle } = headerParts();
    const root = document.documentElement;
    const moon = toggle.querySelector<SVGElement>('.icon-moon');
    const sun = toggle.querySelector<SVGElement>('.icon-sun');
    if (!moon || !sun) {
      throw new Error('Theme toggle icons are missing');
    }

    expect(root.dataset.theme, 'story starts in light mode').toBe('light');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveAttribute('aria-label', t.theme.toDark);
    expect(toggle).toHaveAttribute('title', t.theme.toDark);
    expect(localStorage.getItem('vm-theme'), 'no stored theme initially').toBeNull();
    expect(getComputedStyle(moon).display, 'moon icon shown in light mode').not.toBe('none');
    expect(getComputedStyle(sun).display, 'sun icon hidden in light mode').toBe('none');

    await userEvent.click(toggle);

    expect(root.dataset.theme, 'mouse click switches root to dark theme').toBe('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveAttribute('aria-label', t.theme.toLight);
    expect(toggle).toHaveAttribute('title', t.theme.toLight);
    expect(localStorage.getItem('vm-theme'), 'dark theme persisted').toBe('dark');
    expect(getComputedStyle(moon).display, 'moon icon hidden in dark mode').toBe('none');
    expect(getComputedStyle(sun).display, 'sun icon shown in dark mode').not.toBe('none');
    expect(
      within(header).getByRole('button', { name: t.theme.toLight }),
      'toggle is found by its light-mode label',
    ).toBe(toggle);

    expect(document.activeElement, 'mouse click focuses the toggle').toBe(toggle);
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    expect(document.activeElement, 'keyboard tab returns focus to the toggle').toBe(toggle);
    expect(toggle.matches(':focus-visible'), 'keyboard-focused toggle matches :focus-visible').toBe(
      true,
    );
    const toggleStyle = getComputedStyle(toggle);
    expect(toggleStyle.outlineStyle, 'focused toggle outline style').not.toBe('none');
    expect(parseFloat(toggleStyle.outlineWidth), 'focused toggle outline width').toBeGreaterThan(0);

    await userEvent.keyboard('{Enter}');

    expect(root.dataset.theme, 'keyboard activation returns root to light theme').toBe('light');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveAttribute('aria-label', t.theme.toDark);
    expect(toggle).toHaveAttribute('title', t.theme.toDark);
    expect(localStorage.getItem('vm-theme'), 'light theme persisted').toBe('light');
    expect(getComputedStyle(moon).display, 'moon icon shown again').not.toBe('none');
    expect(getComputedStyle(sun).display, 'sun icon hidden again').toBe('none');
    expect(within(header).getByRole('button', { name: t.theme.toDark })).toBe(toggle);
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectNoHorizontalOverflow();

    const { t, header, inner, brand, nav, links, tools, toggle } = headerParts();

    expectVisibleInViewport(header);
    expectVisibleInViewport(brand);
    expectVisibleInViewport(nav);
    expectVisibleInViewport(tools);
    for (const link of links) {
      expectVisibleInViewport(link);
    }
    expect(links.map((link) => link.textContent)).toEqual([
      t.nav.work,
      t.nav.services,
      t.nav.about,
      t.nav.contact,
    ]);

    expect(getComputedStyle(inner).flexWrap, 'desktop header stays on one line').toBe('nowrap');
    const brandRect = brand.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const toolsRect = tools.getBoundingClientRect();
    const centers = [brandRect, navRect, toolsRect].map((rect) => rect.top + rect.height / 2);
    const spread = Math.max(...centers) - Math.min(...centers);
    expect(spread, 'brand, nav and tools are centered on one row').toBeLessThanOrEqual(2);
    expect(navRect.left, 'nav sits after brand').toBeGreaterThanOrEqual(brandRect.right - 1);
    expect(toolsRect.left, 'tools sit after nav').toBeGreaterThanOrEqual(navRect.right - 1);

    await waitFor(
      () => {
        expect(toggle, 'theme toggle reflects dark mode').toHaveAttribute('aria-pressed', 'true');
        expect(toggle, 'theme toggle offers light mode').toHaveAttribute(
          'aria-label',
          t.theme.toLight,
        );
        expect(toggle, 'theme toggle title offers light mode').toHaveAttribute(
          'title',
          t.theme.toLight,
        );
      },
      { timeout: 3000 },
    );
    expect(within(header).getByRole('button', { name: t.theme.toLight })).toBe(toggle);

    const moon = toggle.querySelector<SVGElement>('.icon-moon');
    const sun = toggle.querySelector<SVGElement>('.icon-sun');
    if (!moon || !sun) {
      throw new Error('Theme toggle icons are missing');
    }
    expect(getComputedStyle(moon).display, 'moon icon hidden in dark mode').toBe('none');
    expect(getComputedStyle(sun).display, 'sun icon shown in dark mode').not.toBe('none');

    expectNoHorizontalOverflow();
  },
};
