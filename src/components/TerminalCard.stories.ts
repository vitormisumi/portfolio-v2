import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen } from 'storybook/test';
import TerminalCard from './TerminalCard.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectHorizontallyInViewport,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisible,
  expectVisibleInViewport,
  expectWithinHorizontally,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const meta = {
  title: 'Components/TerminalCard',
  component: TerminalCard,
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

function terminalParts() {
  const t = content.en;
  const terminal = screen.getByRole('complementary', { name: 'Terminal' });
  const lines = Array.from(
    terminal.querySelectorAll<HTMLElement>('.terminal-line, .terminal-output'),
  );
  if (lines.length === 0) {
    throw new Error('Terminal card is missing its output lines');
  }
  return { t, terminal, lines };
}

function expectTerminalLinesContained(terminal: Element, lines: HTMLElement[]) {
  for (const line of lines) {
    expectVisible(line);
    expectHorizontallyInViewport(line);
    expectWithinHorizontally(line, terminal);
    expect(
      line.scrollWidth,
      'terminal line content stays within its box',
    ).toBeLessThanOrEqual(line.clientWidth + 1);
  }
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectNoHorizontalOverflow();

    const { t, terminal, lines } = terminalParts();
    expectVisibleInViewport(terminal);
    expectTerminalLinesContained(terminal, lines);

    for (const line of lines) {
      expect(getComputedStyle(line).overflowWrap, 'terminal text can wrap anywhere').toBe(
        'anywhere',
      );
    }

    const outputs = Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-output'));
    const longOutput = outputs.find((output) =>
      output.textContent?.includes(t.terminal.servicesJson),
    );
    if (!longOutput) {
      throw new Error('Terminal card is missing the long services JSON output');
    }
    const lineHeight = Number.parseFloat(getComputedStyle(longOutput).lineHeight);
    expect(
      longOutput.getBoundingClientRect().height,
      'long services output wraps to multiple lines on mobile',
    ).toBeGreaterThan(lineHeight * 1.5);

    expectNoHorizontalOverflow();
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectNoHorizontalOverflow();

    const { terminal, lines } = terminalParts();
    expectVisibleInViewport(terminal);
    expectTerminalLinesContained(terminal, lines);

    expectNoHorizontalOverflow();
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

    const { terminal, lines } = terminalParts();
    expectVisibleInViewport(terminal);
    expectTerminalLinesContained(terminal, lines);
    expect(
      getComputedStyle(terminal).backgroundColor,
      'terminal uses the dark surface token',
    ).toBe('rgb(18, 22, 23)');
    expect(
      getComputedStyle(terminal).color,
      'terminal uses the dark text token',
    ).toBe('rgb(230, 235, 232)');

    expectNoHorizontalOverflow();
  },
};
