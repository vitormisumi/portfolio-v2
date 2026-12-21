import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, waitFor, within } from 'storybook/test';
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
