import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, waitFor, within } from 'storybook/test';
import About from './About.astro';
import { terminalStoryProjects } from './terminal-fixtures';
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
    await expectDesktopAbout('en');
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await expectDesktopAbout('pt');
  },
};

function aboutParts(lang: Lang = 'en') {
  const t = content[lang].about;
  const section = screen.getByRole('region', { name: t.title });
  const heading = within(section).getByRole('heading', { level: 2, name: t.title });
  const grid = section.querySelector<HTMLElement>('.about-grid');
  const copy = section.querySelector<HTMLElement>('.about-copy');
  const terminalCard = section.querySelector<HTMLElement>('.terminal-card');
  if (!grid || !copy || !terminalCard) {
    throw new Error('About is missing its grid, copy or terminal card');
  }
  const terminal = within(section).getByRole('complementary', { name: 'Terminal' });
  expect(terminal, 'About terminal is the terminal card element').toBe(terminalCard);
  return { t, section, heading, grid, copy, terminal };
}

function expectStackedAbout(viewport: 'mobile' | 'tablet', lang: Lang = 'en') {
  expectNoHorizontalOverflow();
  const { section, heading, grid, copy, terminal } = aboutParts(lang);

  expectGridColumns(grid, 1);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(terminal);

  const copyRect = copy.getBoundingClientRect();
  const terminalRect = terminal.getBoundingClientRect();
  expect(
    terminalRect.top,
    `${viewport} about terminal stacks below the copy`,
  ).toBeGreaterThanOrEqual(copyRect.bottom - 1);
  expect(
    Math.abs(terminalRect.left - copyRect.left),
    'about terminal shares the left edge',
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(terminalRect.right - copyRect.right),
    'about terminal shares the right edge',
  ).toBeLessThanOrEqual(1);

  expectNoHorizontalOverflow();
}

async function expectDesktopAbout(lang: Lang = 'en') {
  expectNoHorizontalOverflow();
  const { section, heading, grid, copy, terminal } = aboutParts(lang);

  expectGridColumns(grid, 2);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(terminal);

  const copyRect = copy.getBoundingClientRect();
  const terminalRect = terminal.getBoundingClientRect();
  expect(terminalRect.left, 'about terminal sits beside the copy').toBeGreaterThanOrEqual(
    copyRect.right - 1,
  );
  expect(
    Math.abs(terminalRect.top - copyRect.top),
    'about columns align at the top',
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(terminalRect.height - copyRect.height),
    'about terminal stretches to the copy height',
  ).toBeLessThanOrEqual(2);

  const history = terminal.querySelector<HTMLElement>('.terminal-history');
  const body = terminal.querySelector<HTMLElement>('.terminal-body');
  const form = terminal.querySelector<HTMLFormElement>('.terminal-form');
  if (!history || !body || !form) {
    throw new Error('About terminal is missing its history, body or form');
  }

  await waitFor(() => {
    expect(form.hidden, 'about terminal form is revealed after init').toBe(false);
  });
  await settleLayout();

  const bodyStyle = getComputedStyle(body);
  const bodyRect = body.getBoundingClientRect();
  const historyRect = history.getBoundingClientRect();
  const formRect = form.getBoundingClientRect();
  expect(
    Math.abs(historyRect.top - (bodyRect.top + Number.parseFloat(bodyStyle.paddingTop))),
    'about terminal history fills from the body content top',
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(formRect.bottom - (bodyRect.bottom - Number.parseFloat(bodyStyle.paddingBottom))),
    'about terminal form sits at the body content bottom',
  ).toBeLessThanOrEqual(2);

  const originalNodes = Array.from(history.childNodes);
  const historyHeight = history.getBoundingClientRect().height;
  const terminalHeight = terminal.getBoundingClientRect().height;
  for (let index = 1; index <= 40; index += 1) {
    const line = document.createElement('p');
    line.className = 'terminal-output';
    line.textContent = `overflow line ${index}`;
    history.append(line);
  }
  await settleLayout();
  expect(
    history.scrollHeight,
    'overflowing output scrolls inside the terminal history',
  ).toBeGreaterThan(history.clientHeight);
  expect(
    history.getBoundingClientRect().height,
    'overflowing output does not grow the terminal history box',
  ).toBeLessThanOrEqual(historyHeight + 1);
  expect(
    Math.abs(terminal.getBoundingClientRect().height - terminalHeight),
    'overflowing output does not grow the terminal card',
  ).toBeLessThanOrEqual(1);
  history.replaceChildren(...originalNodes);
  await settleLayout();

  expectNoHorizontalOverflow();
  return { terminal };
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
    const { terminal } = await expectDesktopAbout();

    expect(
      getComputedStyle(terminal).backgroundColor,
      'about terminal uses the dark surface token',
    ).toBe('rgb(20, 18, 15)');
    expect(getComputedStyle(terminal).color, 'about terminal uses the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
  },
};

function aboutTextParts(lang: Lang = 'en') {
  const parts = aboutParts(lang);
  const label = parts.section.querySelector<HTMLElement>('.section-label');
  const paragraph = parts.section.querySelector<HTMLElement>('.about-paragraph');
  if (!label || !paragraph) {
    throw new Error('About is missing its label or paragraph');
  }
  return { ...parts, label, paragraph };
}

export const AccentBackground = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const { terminal } = await expectDesktopAbout('en');
    const { section, heading, label, paragraph } = aboutTextParts('en');

    const sectionStyle = getComputedStyle(section);
    expect(sectionStyle.backgroundColor, 'about section uses the light accent band').toBe(
      'rgb(31, 74, 58)',
    );
    expect(sectionStyle.backgroundImage, 'about section draws the accent grid texture').toContain(
      'linear-gradient',
    );
    expect(getComputedStyle(heading).color, 'about heading uses accent ink').toBe(
      'rgb(248, 246, 238)',
    );
    expect(getComputedStyle(label).color, 'about label uses accent ink').toBe('rgb(248, 246, 238)');
    expect(getComputedStyle(paragraph).color, 'about paragraph uses accent ink mix').toBe(
      'color(srgb 0.972549 0.964706 0.933333 / 0.86)',
    );
    expect(
      getComputedStyle(terminal).backgroundColor,
      'about terminal keeps the light surface token',
    ).toBe('rgb(251, 250, 245)');
    expect(getComputedStyle(terminal).color, 'about terminal keeps the light text token').toBe(
      'rgb(31, 30, 24)',
    );
  },
};

export const AccentBackgroundDark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { terminal } = await expectDesktopAbout('en');
    const { section, heading, label, paragraph } = aboutTextParts('en');

    const sectionStyle = getComputedStyle(section);
    expect(sectionStyle.backgroundColor, 'about section uses the dark accent band').toBe(
      'rgb(143, 192, 169)',
    );
    expect(sectionStyle.backgroundImage, 'about section draws the accent grid texture').toContain(
      'linear-gradient',
    );
    expect(getComputedStyle(heading).color, 'about heading uses dark accent ink').toBe(
      'rgb(19, 32, 27)',
    );
    expect(getComputedStyle(label).color, 'about label uses dark accent ink').toBe(
      'rgb(19, 32, 27)',
    );
    expect(getComputedStyle(paragraph).color, 'about paragraph uses dark accent ink mix').toBe(
      'color(srgb 0.0745098 0.12549 0.105882 / 0.86)',
    );
    expect(
      getComputedStyle(terminal).backgroundColor,
      'about terminal keeps the dark surface token',
    ).toBe('rgb(20, 18, 15)');
    expect(getComputedStyle(terminal).color, 'about terminal keeps the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
  },
};
