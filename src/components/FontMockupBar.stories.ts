import type { FontMockup } from '../content/fonts';
import { fontMockups, getFontMockup } from '../content/fonts';
import { expect, screen, within } from 'storybook/test';
import '../styles/font-mockups.css';
import FontMockupBar from './FontMockupBar.astro';
import {
  darkGlobals,
  desktopGlobals,
  expectDarkTheme,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
} from './story-helpers';

function getMockup(id: string): FontMockup {
  const mockup = getFontMockup(id);
  if (!mockup) {
    throw new Error(`Missing font mockup: ${id}`);
  }
  return mockup;
}

const darkMobileGlobals = {
  theme: 'dark',
  viewport: mobileGlobals.viewport,
};

const meta = {
  component: FontMockupBar,
  args: { current: getMockup('iosevka-charon-mono') },
  argTypes: {
    current: {
      control: 'inline-radio' as const,
      options: fontMockups.map((font) => font.id),
      mapping: Object.fromEntries(fontMockups.map((font) => [font.id, font])),
    },
  },
};

export default meta;

function barParts() {
  const nav = screen.getByRole('navigation', { name: 'Font mockup switcher' });
  const inner = nav.querySelector<HTMLElement>('.font-mockup-bar-inner');
  const current = nav.querySelector<HTMLElement>('.font-mockup-current');
  const list = nav.querySelector<HTMLElement>('.font-mockup-list');
  if (!inner || !current || !list) {
    throw new Error('FontMockupBar is missing its layout elements');
  }
  const links = within(nav).getAllByRole('link');
  const allLink = within(nav).getByRole('link', { name: 'All mockups' });
  return { nav, inner, current, list, links, allLink };
}

function expectBarContent(currentFont: FontMockup) {
  const { nav, current, links, allLink } = barParts();

  expectVisibleInViewport(nav);
  expect(current).toHaveTextContent(currentFont.name);
  expect(links).toHaveLength(fontMockups.length + 1);

  for (const font of fontMockups) {
    const link = within(nav).getByRole('link', { name: font.name });
    expect(link).toHaveAttribute('href', `/fonts/${font.id}/`);
    expectVisibleInViewport(link);
    if (font.id === currentFont.id) {
      expect(link).toHaveAttribute('aria-current', 'page');
    } else {
      expect(link).not.toHaveAttribute('aria-current');
    }
  }

  expect(allLink).toHaveAttribute('href', '/fonts/');
  expectVisibleInViewport(allLink);

  const position = getComputedStyle(nav).position;
  expect(position, 'mockup bar is not sticky').not.toBe('sticky');
  expect(position, 'mockup bar is not fixed').not.toBe('fixed');

  return { nav, current, links, allLink };
}

function expectWrappedBar() {
  expectNoHorizontalOverflow();
  const { nav, inner, list, links, allLink } = barParts();

  expect(getComputedStyle(inner).flexWrap, 'bar items can wrap').toBe('wrap');
  expect(getComputedStyle(list).flexWrap, 'font links can wrap').toBe('wrap');
  expectVisibleInViewport(nav);
  expectVisibleInViewport(list);
  expectVisibleInViewport(allLink);
  for (const link of links) {
    expectVisibleInViewport(link);
  }

  expectNoHorizontalOverflow();
  return { nav, inner, list, links, allLink };
}

export const IosevkaCharonMono = {
  args: { current: getMockup('iosevka-charon-mono') },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectBarContent(getMockup('iosevka-charon-mono'));
    expectNoHorizontalOverflow();
  },
};

export const OxygenMono = {
  args: { current: getMockup('oxygen-mono') },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectBarContent(getMockup('oxygen-mono'));
    expectNoHorizontalOverflow();
  },
};

export const SpaceMono = {
  args: { current: getMockup('space-mono') },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectBarContent(getMockup('space-mono'));
    expectNoHorizontalOverflow();
  },
};

export const ShareTechMono = {
  args: { current: getMockup('share-tech-mono') },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectBarContent(getMockup('share-tech-mono'));
    expectNoHorizontalOverflow();
  },
};

export const Mobile = {
  args: { current: getMockup('iosevka-charon-mono') },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectBarContent(getMockup('iosevka-charon-mono'));
    const { inner, list } = expectWrappedBar();

    const innerRect = inner.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    expect(listRect.left, 'link list starts inside the bar').toBeGreaterThanOrEqual(
      innerRect.left - 1,
    );
    expect(listRect.right, 'link list ends inside the bar').toBeLessThanOrEqual(
      innerRect.right + 1,
    );

    const linkRows = new Set(
      Array.from(list.querySelectorAll('a')).map((link) =>
        Math.round(link.getBoundingClientRect().top),
      ),
    );
    expect(linkRows.size, 'font links wrap onto more than one row at 320px').toBeGreaterThan(1);
  },
};

export const Dark = {
  args: { current: getMockup('space-mono') },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectBarContent(getMockup('space-mono'));
    expectWrappedBar();
  },
};

export const DarkMobile = {
  args: { current: getMockup('share-tech-mono') },
  globals: darkMobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectDarkTheme();
    expectBarContent(getMockup('share-tech-mono'));
    expectWrappedBar();
  },
};
