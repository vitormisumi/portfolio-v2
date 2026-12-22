import type { FontMockup } from '../content/fonts';
import { fontMockups, getFontMockup } from '../content/fonts';
import { content } from '../content/site';
import { expect, screen } from 'storybook/test';
import '../styles/font-mockups.css';
import FontSpecimenCard from './FontSpecimenCard.astro';
import {
  darkGlobals,
  desktopGlobals,
  expectDarkTheme,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  expectWithinHorizontally,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

type CanvasQueries = typeof screen;

function getMockup(id: string): FontMockup {
  const mockup = getFontMockup(id);
  if (!mockup) {
    throw new Error(`Missing font mockup: ${id}`);
  }
  return mockup;
}

const meta = {
  component: FontSpecimenCard,
  args: { font: getMockup('iosevka-charon-mono') },
  argTypes: {
    font: {
      control: 'inline-radio' as const,
      options: fontMockups.map((font) => font.id),
      mapping: Object.fromEntries(fontMockups.map((font) => [font.id, font])),
    },
  },
};

export default meta;

function cardParts(canvas: CanvasQueries, font: FontMockup) {
  const card = canvas.getByRole('article', { name: font.name });
  const heading = canvas.getByRole('heading', { level: 2, name: font.name });
  const link = canvas.getByRole('link', { name: `Open full mockup of ${font.name}` });
  const display = card.querySelector<HTMLElement>('.font-card-display');
  const body = card.querySelector<HTMLElement>('.font-card-body');
  const terminal = card.querySelector<HTMLElement>('.font-card-terminal');
  const glyphs = card.querySelector<HTMLElement>('.font-card-glyphs');
  const weights = card.querySelector<HTMLElement>('.font-card-weights');
  if (!display || !body || !terminal || !glyphs || !weights) {
    throw new Error(`FontSpecimenCard ${font.id} is missing specimen elements`);
  }
  return { card, heading, link, display, body, terminal, glyphs, weights };
}

function expectCardContent(canvas: CanvasQueries, font: FontMockup) {
  const parts = cardParts(canvas, font);
  const { card, heading, link, weights } = parts;

  expect(card).toHaveAttribute('data-font-mockup', font.id);
  expect(card.contains(heading), 'card heading is inside the card').toBe(true);
  expect(heading).toHaveTextContent(font.name);
  expect(weights).toHaveTextContent('Weights');
  expect(weights).toHaveTextContent(font.weights);

  expect(card).toHaveTextContent(content.en.hero.tag);
  expect(card).toHaveTextContent(content.en.hero.name);
  expect(card).toHaveTextContent(content.en.hero.lead);
  expect(card).toHaveTextContent(content.en.terminal.whoamiOut);
  expect(card).toHaveTextContent(content.pt.about.title);
  expect(card).toHaveTextContent(content.pt.terminal.statusOut);

  expect(link).toHaveAttribute('href', `/fonts/${font.id}/`);
  expect(link).toHaveTextContent('Open full mockup');

  expectVisibleInViewport(card);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(link);

  return parts;
}

function expectCandidateFont(font: FontMockup, parts: ReturnType<typeof cardParts>) {
  const expected = `"${font.name}", ui-monospace, monospace`;
  const { card, heading, link, display, body, terminal, glyphs, weights } = parts;
  const elements = [
    ['card', card],
    ['heading', heading],
    ['weights', weights],
    ['display sample', display],
    ['body sample', body],
    ['terminal sample', terminal],
    ['glyph sample', glyphs],
    ['link', link],
  ] as const;

  for (const [label, element] of elements) {
    expect(getComputedStyle(element).fontFamily, `${label} uses ${font.name}`).toBe(expected);
  }
}

function expectFitsCard(parts: ReturnType<typeof cardParts>) {
  const { card, heading, link, display, body, terminal, glyphs, weights } = parts;
  expectWithinHorizontally(heading, card, 'card heading');
  expectWithinHorizontally(weights, card, 'card weights');
  expectWithinHorizontally(display, card, 'display sample');
  expectWithinHorizontally(body, card, 'body sample');
  expectWithinHorizontally(terminal, card, 'terminal sample');
  expectWithinHorizontally(glyphs, card, 'glyph sample');
  expectWithinHorizontally(link, card, 'card link');
}

export const IosevkaCharonMono = {
  args: { font: getMockup('iosevka-charon-mono') },
  globals: desktopGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('desktop');
    const font = getMockup('iosevka-charon-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const OxygenMono = {
  args: { font: getMockup('oxygen-mono') },
  globals: desktopGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('desktop');
    const font = getMockup('oxygen-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const SpaceMono = {
  args: { font: getMockup('space-mono') },
  globals: desktopGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('desktop');
    const font = getMockup('space-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const ShareTechMono = {
  args: { font: getMockup('share-tech-mono') },
  globals: desktopGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('desktop');
    const font = getMockup('share-tech-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const Mobile = {
  args: { font: getMockup('oxygen-mono') },
  globals: mobileGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('mobile');
    const font = getMockup('oxygen-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const Tablet = {
  args: { font: getMockup('space-mono') },
  globals: tabletGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('tablet');
    const font = getMockup('space-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expectNoHorizontalOverflow();
  },
};

export const Dark = {
  args: { font: getMockup('share-tech-mono') },
  globals: darkGlobals,
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const font = getMockup('share-tech-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expect(getComputedStyle(parts.card).backgroundColor, 'card uses the dark panel token').toBe(
      'rgb(28, 34, 35)',
    );
    expect(getComputedStyle(parts.card).color, 'card uses the dark text token').toBe(
      'rgb(230, 235, 232)',
    );
    expectNoHorizontalOverflow();
  },
};

export const DarkMobile = {
  args: { font: getMockup('iosevka-charon-mono') },
  globals: { theme: 'dark', viewport: mobileGlobals.viewport },
  play: async ({ canvas }: { canvas: CanvasQueries }) => {
    await settleLayout();
    expectViewport('mobile');
    expectDarkTheme();
    const font = getMockup('iosevka-charon-mono');
    const parts = expectCardContent(canvas, font);
    expectCandidateFont(font, parts);
    expectFitsCard(parts);
    expect(getComputedStyle(parts.card).backgroundColor, 'card uses the dark panel token').toBe(
      'rgb(28, 34, 35)',
    );
    expectNoHorizontalOverflow();
  },
};
