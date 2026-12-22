import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen } from 'storybook/test';
import About from './About.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const meta = {
  title: 'Components/About',
  component: About,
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

function aboutParts() {
  const t = content.en.about;
  const section = screen.getByRole('region', { name: t.title });
  const heading = screen.getByRole('heading', { level: 2, name: t.title });
  const grid = section.querySelector<HTMLElement>('.about-grid');
  const copy = section.querySelector<HTMLElement>('.about-copy');
  const facts = section.querySelector<HTMLElement>('.about-facts');
  if (!grid || !copy || !facts) {
    throw new Error('About is missing its grid, copy or facts elements');
  }
  return { t, section, heading, grid, copy, facts };
}

function expectStackedAbout(viewport: 'mobile' | 'tablet') {
  expectNoHorizontalOverflow();
  const { section, heading, grid, copy, facts } = aboutParts();

  expectGridColumns(grid, 1);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(facts);

  const copyRect = copy.getBoundingClientRect();
  const factsRect = facts.getBoundingClientRect();
  expect(factsRect.top, `${viewport} about facts stack below the copy`).toBeGreaterThanOrEqual(
    copyRect.bottom - 1,
  );
  expect(
    Math.abs(factsRect.left - copyRect.left),
    'about column shares the left edge',
  ).toBeLessThanOrEqual(1);

  expectNoHorizontalOverflow();
}

function expectDesktopAbout() {
  expectNoHorizontalOverflow();
  const { section, heading, grid, copy, facts } = aboutParts();

  expectGridColumns(grid, 2);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(facts);

  const copyRect = copy.getBoundingClientRect();
  const factsRect = facts.getBoundingClientRect();
  expect(factsRect.left, 'about facts sit beside the copy').toBeGreaterThanOrEqual(
    copyRect.right - 1,
  );
  expect(
    Math.abs(factsRect.top - copyRect.top),
    'about columns align at the top',
  ).toBeLessThanOrEqual(2);

  expectNoHorizontalOverflow();
  return { facts };
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedAbout('mobile');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedAbout('tablet');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { facts } = expectDesktopAbout();

    expect(getComputedStyle(facts).backgroundColor, 'about facts use the dark panel token').toBe(
      'rgb(35, 31, 27)',
    );
    const label = facts.querySelector<HTMLElement>('.about-fact-label');
    const value = facts.querySelector<HTMLElement>('.about-fact-value');
    if (!label || !value) {
      throw new Error('About facts are missing their label or value');
    }
    expect(getComputedStyle(label).color, 'about fact labels use the dark muted token').toBe(
      'rgb(169, 161, 147)',
    );
    expect(getComputedStyle(value).color, 'about fact values use the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
  },
};
