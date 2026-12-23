import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import Hero from './Hero.astro';
import { heroNoImageProjects, heroPtProjects, heroWorkProjects } from './hero-fixtures';
import {
  darkGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectNoOverlaps,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const edgeDesktopViewport = {
  name: 'Desktop edge (960px)',
  styles: { width: '960px', height: '1024px' },
  type: 'desktop',
};

const edgeDesktopGlobals = {
  viewport: { value: 'edgeDesktop', isRotated: false },
};

const meta = {
  title: 'Components/Hero',
  component: Hero,
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
};

export default meta;

export const English = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectHeroHeadings('en');
    expectPreviewWiderThanCopy('en');
    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectHeroHeadings('pt');
    expectPreviewWiderThanCopy('pt');
    expectEqualCtaWidths('pt');
    expectNoHorizontalOverflow();
  },
};

export const EdgeDesktop = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: edgeDesktopGlobals,
  parameters: {
    viewport: {
      options: { edgeDesktop: edgeDesktopViewport },
    },
  },
  play: async () => {
    await settleLayout();
    expect(window.innerWidth, 'edge desktop viewport width').toBe(960);

    const { hero, copy, heading, preview, ctaPrimary, ctaSecondary } = heroParts('en');
    expectGridColumns(hero, 2);
    expectPreviewWiderThanCopy('en');
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(preview);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);
    expectNoOverlaps([copy, preview], 'hero copy and work preview');
    expectAlignedRow(copy, preview, 'copy and work preview');
    expectNoHorizontalOverflow();
  },
};

function heroParts(lang: Lang = 'en') {
  const t = content[lang];
  const hero = screen.getByRole('region', { name: t.hero.headline });
  const copy = hero.querySelector<HTMLElement>('.hero-copy');
  if (!copy) {
    throw new Error('Hero is missing its copy column');
  }
  const heading = within(hero).getByRole('heading', { level: 1 });
  const subheading = within(hero).getByRole('heading', { level: 2 });
  const preview = within(hero).getByRole('complementary', { name: t.hero.workPreview.label });
  const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
  const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
  return { t, hero, copy, heading, subheading, preview, ctaPrimary, ctaSecondary };
}

function expectHeroHeadings(lang: Lang = 'en') {
  const { t, heading, subheading } = heroParts(lang);
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);
}

function expectEqualCtaWidths(lang: Lang = 'en') {
  const t = content[lang];
  const hero = screen.getByRole('region', { name: t.hero.headline });
  const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
  const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
  const actions = Array.from(hero.querySelectorAll<HTMLElement>('.hero-actions .btn'));
  expect(actions, 'hero actions contain both CTA buttons').toHaveLength(2);
  expect(actions[0], 'primary CTA is a hero action button').toBe(ctaPrimary);
  expect(actions[1], 'secondary CTA is a hero action button').toBe(ctaSecondary);

  const primaryWidth = ctaPrimary.getBoundingClientRect().width;
  const secondaryWidth = ctaSecondary.getBoundingClientRect().width;
  expect(primaryWidth, 'primary CTA has a rendered width').toBeGreaterThan(0);
  expect(secondaryWidth, 'secondary CTA has a rendered width').toBeGreaterThan(0);
  expect(
    Math.abs(primaryWidth - secondaryWidth),
    'hero CTA buttons have equal rendered width',
  ).toBeLessThanOrEqual(1);
}

function expectPreviewWiderThanCopy(lang: Lang = 'en') {
  const { hero, copy, preview } = heroParts(lang);
  expectGridColumns(hero, 2);
  const copyWidth = copy.getBoundingClientRect().width;
  const previewWidth = preview.getBoundingClientRect().width;
  expect(copyWidth, 'hero copy column has a rendered width').toBeGreaterThan(0);
  expect(
    previewWidth,
    'desktop work preview column is wider than the hero copy column',
  ).toBeGreaterThan(copyWidth);
}

function expectAlignedRow(left: Element, right: Element, label: string) {
  const leftRect = left.getBoundingClientRect();
  const rightRect = right.getBoundingClientRect();
  expect(rightRect.left, `${label} sit beside each other`).toBeGreaterThanOrEqual(
    leftRect.right - 1,
  );
  const leftCenter = leftRect.top + leftRect.height / 2;
  const rightCenter = rightRect.top + rightRect.height / 2;
  expect(
    Math.abs(leftCenter - rightCenter),
    `${label} align in the two-column row`,
  ).toBeLessThanOrEqual(2);
}

function expectStackedHero(lang: Lang = 'en') {
  const { hero, copy, heading, preview, ctaPrimary, ctaSecondary } = heroParts(lang);

  expectGridColumns(hero, 1);
  expectVisibleInViewport(hero);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(preview);
  expectVisibleInViewport(ctaPrimary);
  expectVisibleInViewport(ctaSecondary);

  const copyRect = copy.getBoundingClientRect();
  const previewRect = preview.getBoundingClientRect();
  expect(previewRect.top, 'work preview stacks below hero copy').toBeGreaterThanOrEqual(
    copyRect.bottom - 1,
  );
  expect(
    Math.abs(previewRect.left - copyRect.left),
    'work preview shares the hero copy left edge',
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(previewRect.right - copyRect.right),
    'work preview shares the hero copy right edge',
  ).toBeLessThanOrEqual(1);

  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('en');
    expectEqualCtaWidths('en');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('en');
    expectEqualCtaWidths('en');
  },
};

export const PortugueseMobile = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('pt');
    expectEqualCtaWidths('pt');
  },
};

export const PortugueseTablet = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('pt');
    expectEqualCtaWidths('pt');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectNoHorizontalOverflow();

    const { hero, copy, heading, preview, ctaPrimary, ctaSecondary } = heroParts('en');

    expectGridColumns(hero, 2);
    expectPreviewWiderThanCopy('en');
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(preview);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);
    expectAlignedRow(copy, preview, 'copy and work preview');
    expect(
      getComputedStyle(preview).backgroundColor,
      'work preview uses the dark panel token',
    ).toBe('rgb(35, 31, 27)');

    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};

export const NoProjectImages = {
  args: { lang: 'en' as Lang, projects: heroNoImageProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const t = content.en;
    const hero = screen.getByRole('region', { name: t.hero.headline });
    expect(hero).toHaveClass('hero--solo');
    expectGridColumns(hero, 1);
    expect(
      within(hero).queryByRole('complementary', { name: t.hero.workPreview.label }),
    ).toBeNull();
    expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).toBeNull();
    expect(hero.querySelector('.hero-work-preview')).toBeNull();
    expect(hero.querySelector('.terminal-card')).toBeNull();
    expect(hero.querySelectorAll('img')).toHaveLength(0);

    const copy = hero.querySelector<HTMLElement>('.hero-copy');
    if (!copy) {
      throw new Error('Hero is missing its copy column');
    }
    const heading = within(hero).getByRole('heading', { level: 1 });
    const subheading = within(hero).getByRole('heading', { level: 2 });
    const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
    const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(subheading);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);
    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};
