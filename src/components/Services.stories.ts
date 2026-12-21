import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen } from 'storybook/test';
import Services from './Services.astro';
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
  title: 'Components/Services',
  component: Services,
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

function servicesParts() {
  const t = content.en.services;
  const section = screen.getByRole('region', { name: t.title });
  const heading = screen.getByRole('heading', { level: 2, name: t.title });
  const grid = section.querySelector<HTMLElement>('.services-grid');
  if (!grid) {
    throw new Error('Services is missing its grid');
  }
  const cards = Array.from(section.querySelectorAll<HTMLElement>('.service-card'));
  if (cards.length !== t.items.length) {
    throw new Error('Services cards are missing');
  }
  return { t, section, heading, grid, cards };
}

function expectStackedServices(viewport: 'mobile' | 'tablet') {
  expectNoHorizontalOverflow();
  const { section, heading, grid, cards } = servicesParts();

  expectGridColumns(grid, 1);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);

  const firstLeft = cards[0]!.getBoundingClientRect().left;
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    expectVisibleInViewport(card);
    expect(
      Math.abs(rect.left - firstLeft),
      `${viewport} card ${i + 1} shares the column`,
    ).toBeLessThanOrEqual(1);
    if (i > 0) {
      expect(
        rect.top,
        `${viewport} service card ${i + 1} stacks below card ${i}`,
      ).toBeGreaterThanOrEqual(cards[i - 1]!.getBoundingClientRect().bottom - 1);
    }
  });

  expectNoHorizontalOverflow();
}

function expectDesktopServices() {
  expectNoHorizontalOverflow();
  const { section, heading, grid, cards } = servicesParts();

  expectGridColumns(grid, 3);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);

  const firstTop = cards[0]!.getBoundingClientRect().top;
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    expectVisibleInViewport(card);
    expect(
      Math.abs(rect.top - firstTop),
      `desktop card ${i + 1} shares the row`,
    ).toBeLessThanOrEqual(1);
    if (i > 0) {
      expect(
        rect.left,
        `desktop service card ${i + 1} sits beside card ${i}`,
      ).toBeGreaterThanOrEqual(cards[i - 1]!.getBoundingClientRect().right - 1);
    }
  });

  expectNoHorizontalOverflow();
  return { cards };
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedServices('mobile');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedServices('tablet');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { cards } = expectDesktopServices();

    for (const card of cards) {
      expect(getComputedStyle(card).backgroundColor, 'service card uses the dark panel token').toBe(
        'rgb(28, 34, 35)',
      );
      const title = card.querySelector<HTMLElement>('.service-title');
      if (!title) {
        throw new Error('Service card is missing its title');
      }
      expect(getComputedStyle(title).color, 'service title uses the dark text token').toBe(
        'rgb(230, 235, 232)',
      );
    }
  },
};
