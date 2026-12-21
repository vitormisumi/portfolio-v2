import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import Footer from './Footer.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectNoHorizontalOverflow,
  expectNoOverlaps,
  expectViewport,
  expectVisibleInViewport,
  expectWithinHorizontally,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const meta = {
  title: 'Components/Footer',
  component: Footer,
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

function footerParts() {
  const t = content.en;
  const footer = screen.getByRole('contentinfo');
  const inner = footer.querySelector<HTMLElement>('.site-footer-inner');
  const brand = footer.querySelector<HTMLElement>('.footer-brand');
  const copy = footer.querySelector<HTMLElement>('.footer-copy');
  const socials = footer.querySelector<HTMLElement>('.footer-socials');
  if (!inner || !brand || !copy || !socials) {
    throw new Error('Footer is missing its layout elements');
  }
  const github = within(footer).getByRole('link', { name: 'GitHub' });
  const linkedin = within(footer).getByRole('link', { name: 'LinkedIn' });
  const backToTop = within(footer).getByRole('link', { name: t.footer.backToTop });
  return { t, footer, inner, brand, copy, socials, github, linkedin, backToTop };
}

function expectFooterLayout() {
  expectNoHorizontalOverflow();
  const partsData = footerParts();
  const { footer, inner, brand, copy, socials, github, linkedin, backToTop } = partsData;

  expectVisibleInViewport(footer);
  expectVisibleInViewport(inner);
  for (const part of [brand, copy, socials, github, linkedin, backToTop]) {
    expectVisibleInViewport(part);
    expectWithinHorizontally(part, footer);
  }
  expect(getComputedStyle(inner).flexWrap, 'footer allows its items to wrap').toBe('wrap');

  const parts = [brand, copy, socials, backToTop];
  expectNoOverlaps(parts, 'footer items');
  expectNoHorizontalOverflow();
  return { ...partsData, parts };
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { parts } = expectFooterLayout();

    const rowTops = new Set(parts.map((part) => Math.round(part.getBoundingClientRect().top)));
    expect(rowTops.size, 'footer items wrap across multiple rows on mobile').toBeGreaterThanOrEqual(
      2,
    );
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectFooterLayout();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { inner } = expectFooterLayout();

    expect(getComputedStyle(inner).color, 'footer uses the dark muted token').toBe(
      'rgb(147, 160, 155)',
    );
  },
};
