import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import Hero from './Hero.astro';
import { terminalStoryProjects } from './terminal-fixtures';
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
  args: { lang: 'en' as Lang, projects: terminalStoryProjects },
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
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectHeroHeadings('en');
    expectLeadSentencesOnSeparateLines('en');
    expectLeadSentencesOnSingleLine('en');
    expectTerminalWiderThanCopy('en');
    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectHeroHeadings('pt');
    expectLeadSentencesOnSeparateLines('pt');
    expectLeadSentencesOnSingleLine('pt');
    expectTerminalWiderThanCopy('pt');
    expectEqualCtaWidths('pt');
    expectNoHorizontalOverflow();
  },
};

export const EdgeDesktop = {
  args: { lang: 'en' as Lang },
  globals: edgeDesktopGlobals,
  parameters: {
    viewport: {
      options: { edgeDesktop: edgeDesktopViewport },
    },
  },
  play: async () => {
    await settleLayout();
    expect(window.innerWidth, 'edge desktop viewport width').toBe(960);

    const { hero, copy, heading, terminal, ctaPrimary, ctaSecondary } = heroParts('en');
    expectGridColumns(hero, 2);
    expectLeadSentencesOnSeparateLines('en');
    expectLeadSentencesOnSingleLine('en');
    expectTerminalWiderThanCopy('en');
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(terminal);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);
    expectNoOverlaps([copy, terminal], 'hero copy and terminal');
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
  const terminal = within(hero).getByRole('complementary', { name: 'Terminal' });
  const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
  const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
  return { t, hero, copy, heading, subheading, terminal, ctaPrimary, ctaSecondary };
}

function expectHeroHeadings(lang: Lang = 'en') {
  const { t, heading, subheading } = heroParts(lang);
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);
}

function sentenceRects(lead: HTMLElement, sentence: string): DOMRect[] {
  const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const index = text.data.indexOf(sentence);
    if (index === -1) continue;
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + sentence.length);
    const rects = Array.from(range.getClientRects()).filter(
      (rect) => rect.width > 0 && rect.height > 0,
    );
    if (rects.length > 0) return rects;
  }
  throw new Error(`Hero lead sentence not found: ${sentence}`);
}

function expectLeadSentencesOnSeparateLines(lang: Lang = 'en') {
  const { t, hero } = heroParts(lang);
  const lead = hero.querySelector<HTMLElement>('.hero-lead');
  if (!lead) {
    throw new Error('Hero is missing its lead paragraph');
  }

  const normalizedText = (lead.textContent ?? '').replace(/\s+/g, ' ').trim();
  expect(normalizedText, 'hero lead text keeps both sentences and their separating space').toBe(
    t.hero.lead,
  );

  const sentences = t.hero.lead.split(/(?<=\.)\s+/);
  expect(sentences, 'hero lead has two sentences').toHaveLength(2);

  const firstRects = sentenceRects(lead, sentences[0]!);
  const secondRects = sentenceRects(lead, sentences[1]!);
  const firstBottom = Math.max(...firstRects.map((rect) => rect.bottom));
  const secondTop = Math.min(...secondRects.map((rect) => rect.top));
  expect(
    secondTop,
    'second lead sentence starts on a new line below the first sentence',
  ).toBeGreaterThanOrEqual(firstBottom - 1);
}

function expectLeadSentencesOnSingleLine(lang: Lang = 'en') {
  const { t, hero } = heroParts(lang);
  const lead = hero.querySelector<HTMLElement>('.hero-lead');
  if (!lead) {
    throw new Error('Hero is missing its lead paragraph');
  }

  const sentences = t.hero.lead.split(/(?<=\.)\s+/);
  expect(sentences, 'hero lead has two sentences').toHaveLength(2);

  sentences.forEach((sentence, index) => {
    const tops = new Set(sentenceRects(lead, sentence).map((rect) => Math.round(rect.top)));
    expect(tops.size, `desktop lead sentence ${index + 1} stays on a single line`).toBe(1);
  });
}

function expectEqualCtaWidths(lang: Lang = 'en') {
  const { hero, ctaPrimary, ctaSecondary } = heroParts(lang);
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

function expectTerminalWiderThanCopy(lang: Lang = 'en') {
  const { hero, copy, terminal } = heroParts(lang);
  expectGridColumns(hero, 2);
  const copyWidth = copy.getBoundingClientRect().width;
  const terminalWidth = terminal.getBoundingClientRect().width;
  expect(copyWidth, 'hero copy column has a rendered width').toBeGreaterThan(0);
  expect(
    terminalWidth,
    'desktop terminal column is wider than the hero copy column',
  ).toBeGreaterThan(copyWidth);
}

function expectStackedHero(lang: Lang = 'en') {
  const { hero, copy, heading, terminal, ctaPrimary, ctaSecondary } = heroParts(lang);

  expectGridColumns(hero, 1);
  expectVisibleInViewport(hero);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(terminal);
  expectVisibleInViewport(ctaPrimary);
  expectVisibleInViewport(ctaSecondary);

  const copyRect = copy.getBoundingClientRect();
  const terminalRect = terminal.getBoundingClientRect();
  expect(terminalRect.top, 'terminal stacks below hero copy').toBeGreaterThanOrEqual(
    copyRect.bottom - 1,
  );
  expect(terminalRect.left, 'terminal shares the hero column').toBeGreaterThanOrEqual(
    copyRect.left - 1,
  );
  expect(terminalRect.right, 'terminal shares the hero column').toBeLessThanOrEqual(
    copyRect.right + 1,
  );

  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('en');
    expectLeadSentencesOnSeparateLines('en');
    expectEqualCtaWidths('en');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('en');
    expectLeadSentencesOnSeparateLines('en');
    expectEqualCtaWidths('en');
  },
};

export const PortugueseMobile = {
  args: { lang: 'pt' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('pt');
    expectLeadSentencesOnSeparateLines('pt');
    expectEqualCtaWidths('pt');
  },
};

export const PortugueseTablet = {
  args: { lang: 'pt' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('pt');
    expectLeadSentencesOnSeparateLines('pt');
    expectEqualCtaWidths('pt');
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

    const { hero, copy, heading, terminal, ctaPrimary, ctaSecondary } = heroParts('en');

    expectGridColumns(hero, 2);
    expectTerminalWiderThanCopy('en');
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(terminal);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);

    const copyRect = copy.getBoundingClientRect();
    const terminalRect = terminal.getBoundingClientRect();
    expect(terminalRect.left, 'terminal sits beside hero copy').toBeGreaterThanOrEqual(
      copyRect.right - 1,
    );
    const copyCenter = copyRect.top + copyRect.height / 2;
    const terminalCenter = terminalRect.top + terminalRect.height / 2;
    expect(
      Math.abs(copyCenter - terminalCenter),
      'copy and terminal align in the two-column row',
    ).toBeLessThanOrEqual(2);
    expect(getComputedStyle(terminal).backgroundColor, 'terminal uses the dark surface token').toBe(
      'rgb(20, 18, 15)',
    );

    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};
