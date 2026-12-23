import type { Lang } from '../content/site';
import { content } from '../content/site';
import { PALETTE_STORAGE_KEY, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from '../scripts/theme';
import { expect, screen, spyOn, userEvent, waitFor, within } from 'storybook/test';
import TerminalCard from './TerminalCard.astro';
import { terminalStoryProjects } from './terminal-fixtures';
import {
  darkGlobals,
  expectDarkTheme,
  expectHorizontallyInViewport,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  expectWithinHorizontally,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const scriptWaits = new WeakMap<HTMLScriptElement, Promise<void>>();
let scriptObserver: MutationObserver | undefined;

function matchesComponentScript(script: HTMLScriptElement): boolean {
  return script.type === 'module' && script.src.includes('TerminalCard.astro');
}

function trackComponentScript(script: HTMLScriptElement): Promise<void> {
  const existing = scriptWaits.get(script);
  if (existing) {
    return existing;
  }
  const wait = new Promise<void>((resolve, reject) => {
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener(
      'error',
      () => reject(new Error('TerminalCard component script failed to load')),
      { once: true },
    );
  });
  scriptWaits.set(script, wait);
  return wait;
}

function observeComponentScripts(): void {
  if (typeof MutationObserver === 'undefined') {
    return;
  }
  if (!scriptObserver) {
    scriptObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of Array.from(mutation.addedNodes)) {
          const scripts =
            node instanceof HTMLScriptElement
              ? [node]
              : node instanceof Element
                ? Array.from(node.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
                : [];
          for (const script of scripts) {
            if (matchesComponentScript(script)) {
              trackComponentScript(script);
            }
          }
        }
      }
    });
  }
  scriptObserver.observe(document.documentElement, { childList: true, subtree: true });
}

async function waitForComponentScripts(): Promise<void> {
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
  ).filter(matchesComponentScript);
  await Promise.all(scripts.map((script) => trackComponentScript(script)));
}

const meta = {
  title: 'Components/TerminalCard',
  component: TerminalCard,
  args: { lang: 'en' as Lang, projects: terminalStoryProjects },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
  beforeEach: () => {
    observeComponentScripts();
  },
  afterEach: async () => {
    await waitForComponentScripts();
  },
};

export default meta;

export const English = {
  args: { lang: 'en' as Lang },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
};

export const AutofocusRespectsExistingFocus = {
  args: { lang: 'en' as Lang },
  beforeEach: () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Existing focus';
    button.dataset.autofocusGuard = '';
    document.body.append(button);
    button.focus();
    expect(document.activeElement, 'pre-init focus target holds focus').toBe(button);
    return () => button.remove();
  },
  play: async () => {
    const guard = document.querySelector<HTMLButtonElement>('[data-autofocus-guard]');
    if (!guard) {
      throw new Error('Autofocus guard button is missing');
    }
    try {
      const { terminal } = await readyTerminal();
      const input = terminalInput(terminal);
      const form = terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
      if (!form) {
        throw new Error('Terminal is missing its form');
      }

      expect(
        document.activeElement,
        'terminal init preserves focus on an already-focused element',
      ).toBe(guard);
      expect(document.activeElement, 'terminal input does not steal focus').not.toBe(input);
      expect(input.matches(':focus'), 'terminal input is not focused').toBe(false);
      expect(
        getComputedStyle(form).backgroundColor,
        'unfocused terminal form row has no focus tint',
      ).toBe('rgba(0, 0, 0, 0)');
    } finally {
      guard.remove();
    }
  },
};

function terminalParts(lang: Lang = 'en') {
  const t = content[lang];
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
    expectVisibleInViewport(line);
    expectHorizontallyInViewport(line);
    expectWithinHorizontally(line, terminal);
    expect(line.scrollWidth, 'terminal line content stays within its box').toBeLessThanOrEqual(
      line.clientWidth + 1,
    );
  }
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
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
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('tablet');
    expectNoHorizontalOverflow();

    const { terminal, lines } = terminalParts();
    expectVisibleInViewport(terminal);
    expectTerminalLinesContained(terminal, lines);

    const input = terminalInput(terminal);
    const form = terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
    if (!form) {
      throw new Error('Terminal is missing its form');
    }
    expect(
      getComputedStyle(input).fontSize,
      'tablet terminal input is 16px to prevent touch focus zoom',
    ).toBe('16px');
    expect(
      form.getBoundingClientRect().height,
      'tablet terminal form keeps a 44px touch target',
    ).toBeGreaterThanOrEqual(44);

    expectNoHorizontalOverflow();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectNoHorizontalOverflow();

    const { terminal, lines } = terminalParts();
    expectVisibleInViewport(terminal);
    expectTerminalLinesContained(terminal, lines);
    expect(getComputedStyle(terminal).backgroundColor, 'terminal uses the dark surface token').toBe(
      'rgb(20, 18, 15)',
    );
    expect(getComputedStyle(terminal).color, 'terminal uses the dark text token').toBe(
      'rgb(236, 231, 220)',
    );

    expectNoHorizontalOverflow();
  },
};

async function readyTerminal(lang: Lang = 'en') {
  await waitForComponentScripts();
  const parts = terminalParts(lang);
  await waitFor(() => {
    const form = parts.terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
    expect(form, 'terminal form is present').not.toBeNull();
    expect(form?.hidden, 'terminal form is revealed after init').toBe(false);
  });
  return parts;
}

function terminalInput(terminal: HTMLElement, lang: Lang = 'en'): HTMLInputElement {
  const input = within(terminal).getByLabelText(content[lang].terminal.inputLabel);
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('Terminal input is not an input element');
  }
  return input;
}

function terminalHistory(terminal: HTMLElement): HTMLElement {
  const history = terminal.querySelector<HTMLElement>('[data-terminal-history]');
  if (!history) {
    throw new Error('Terminal is missing its history log');
  }
  return history;
}

function outputTexts(terminal: HTMLElement): string[] {
  return Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-output')).map(
    (output) => output.textContent ?? '',
  );
}

function lastOutput(terminal: HTMLElement): HTMLElement {
  const last = Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-output')).at(-1);
  if (!last) {
    throw new Error('Terminal has no output lines');
  }
  return last;
}

function lastError(terminal: HTMLElement): HTMLElement | undefined {
  return Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-error')).at(-1);
}

function expectHelpLines(terminal: HTMLElement, lang: Lang): HTMLElement[] {
  const t = content[lang];
  const entries = Object.values(t.terminal.commands);
  const width = Math.max(...entries.map((entry) => entry.usage.length));
  const helpLines = Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-help'));
  expect(helpLines, `${lang} help lines`).toHaveLength(entries.length);

  const prompt = terminal.querySelector<HTMLElement>('.terminal-prompt');
  if (!prompt) {
    throw new Error('Terminal is missing its prompt');
  }
  const accentColor = getComputedStyle(prompt).color;

  for (const line of helpLines) {
    expect(line).toHaveClass('terminal-output', 'terminal-help');
    const command = line.querySelector<HTMLElement>('.terminal-help-command');
    const description = line.querySelector<HTMLElement>('.terminal-help-description');
    if (!command || !description) {
      throw new Error(`Help line is missing command or description spans: ${line.textContent}`);
    }
    const commandText = command.textContent ?? '';
    const descriptionText = description.textContent ?? '';
    const entry = entries.find((candidate) => candidate.usage.padEnd(width) === commandText);
    expect(entry, `${lang} help command ${commandText} is a padded usage`).toBeDefined();
    expect(commandText).toBe(entry?.usage.padEnd(width));
    expect(descriptionText).toBe(entry?.description);
    expect(line.textContent).toBe(`${commandText} — ${descriptionText}`);

    const commandColor = getComputedStyle(command).color;
    const descriptionColor = getComputedStyle(description).color;
    expect(commandColor, 'help command uses the accent color').toBe(accentColor);
    expect(descriptionColor, 'help description uses the muted output color').toBe(
      getComputedStyle(line).color,
    );
    expect(commandColor, 'help command and description colors differ').not.toBe(descriptionColor);
  }

  return helpLines;
}

async function expectWrappedHelpDescription(helpLines: HTMLElement[]): Promise<void> {
  const longest = helpLines.reduce((best, line) =>
    (line.textContent?.length ?? 0) > (best.textContent?.length ?? 0) ? line : best,
  );
  const command = longest.querySelector<HTMLElement>('.terminal-help-command');
  const description = longest.querySelector<HTMLElement>('.terminal-help-description');
  if (!command || !description) {
    throw new Error('Help line is missing command or description spans');
  }
  const previousMaxWidth = longest.style.maxWidth;
  try {
    longest.style.maxWidth = '24ch';
    await settleLayout();
    const range = document.createRange();
    range.selectNodeContents(description);
    const lineTops = new Set(
      Array.from(range.getClientRects())
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map((rect) => Math.round(rect.top)),
    );
    expect(
      lineTops.size,
      'at least one help description wraps across lines at desktop width',
    ).toBeGreaterThan(1);
    const commandColor = getComputedStyle(command).color;
    const descriptionColor = getComputedStyle(description).color;
    expect(descriptionColor, 'wrapped description keeps the muted output color').toBe(
      getComputedStyle(longest).color,
    );
    expect(descriptionColor, 'wrapped description keeps its own color').not.toBe(commandColor);
  } finally {
    longest.style.maxWidth = previousMaxWidth;
    await settleLayout();
  }
}

async function runCommand(terminal: HTMLElement, command: string, lang: Lang = 'en') {
  const input = terminalInput(terminal, lang);
  await userEvent.click(input);
  await userEvent.clear(input);
  await userEvent.type(input, `${command}{Enter}`);
  const echo = Array.from(terminal.querySelectorAll<HTMLElement>('.terminal-line')).at(-1);
  expect(echo?.textContent, `echo for ${command}`).toBe(`$ ${command}`);
  const prompt = echo?.querySelector('.terminal-prompt');
  expect(prompt, `prompt for ${command}`).toHaveAttribute('aria-hidden', 'true');
  expect(prompt).toHaveTextContent('$');
  expect(input.value, `input cleared after ${command}`).toBe('');
  return echo;
}

function mockMatchMedia(options: { reducedMotion?: boolean; dark?: boolean } = {}) {
  const original = window.matchMedia;
  let reducedMotion = options.reducedMotion ?? false;
  let dark = options.dark ?? false;
  window.matchMedia = ((query: string) => {
    if (query === '(prefers-reduced-motion: reduce)') {
      return {
        matches: reducedMotion,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      } as MediaQueryList;
    }
    if (query === '(prefers-color-scheme: dark)') {
      return {
        matches: dark,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      } as MediaQueryList;
    }
    return original.call(window, query);
  }) as typeof window.matchMedia;
  return {
    setReducedMotion(value: boolean) {
      reducedMotion = value;
    },
    setDark(value: boolean) {
      dark = value;
    },
    restore() {
      window.matchMedia = original;
    },
  };
}

function restoreRootTheme(previous: {
  mode: string | undefined;
  theme: string | undefined;
  palette: string | undefined;
  storedMode: string | null;
  storedPalette: string | null;
}) {
  const root = document.documentElement;
  if (previous.mode === undefined) delete root.dataset.mode;
  else root.dataset.mode = previous.mode;
  if (previous.theme === undefined) delete root.dataset.theme;
  else root.dataset.theme = previous.theme;
  if (previous.palette === undefined) delete root.dataset.palette;
  else root.dataset.palette = previous.palette;
  try {
    if (previous.storedMode === null) localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, previous.storedMode);
    if (previous.storedPalette === null) localStorage.removeItem(PALETTE_STORAGE_KEY);
    else localStorage.setItem(PALETTE_STORAGE_KEY, previous.storedPalette);
  } catch {
    // Storage may be unavailable; the theme still applies.
  }
}

function captureRootTheme() {
  const root = document.documentElement;
  return {
    mode: root.dataset.mode,
    theme: root.dataset.theme,
    palette: root.dataset.palette,
    storedMode: localStorage.getItem(THEME_STORAGE_KEY),
    storedPalette: localStorage.getItem(PALETTE_STORAGE_KEY),
  };
}

export const HelpAndContentCommands = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { t, terminal } = await readyTerminal();
    const history = terminalHistory(terminal);

    const outputsBeforeHelp = history.querySelectorAll('.terminal-output').length;
    await runCommand(terminal, 'help');
    const helpOutputs = outputTexts(terminal);
    const helpEntries = Object.values(t.terminal.commands);
    const helpWidth = Math.max(...helpEntries.map((entry) => entry.usage.length));
    for (const entry of helpEntries) {
      expect(helpOutputs, `help lists ${entry.usage}`).toContain(
        `${entry.usage.padEnd(helpWidth)} — ${entry.description}`,
      );
    }
    expect(history.querySelectorAll('.terminal-output')).toHaveLength(
      outputsBeforeHelp + Object.keys(t.terminal.commands).length,
    );

    const helpLines = expectHelpLines(terminal, 'en');
    await expectWrappedHelpDescription(helpLines);

    await runCommand(terminal, 'ls');
    for (const line of [
      'sections: work services about contact',
      'projects:',
      '01  Studio Aurora',
      '02  Clínica Norte',
      '03  Field Notes',
    ]) {
      expect(outputTexts(terminal), `ls output includes ${line}`).toContain(line);
    }

    await runCommand(terminal, 'work');
    for (const line of [
      'Selected work',
      '01  Studio Aurora  Website  2026',
      '02  Clínica Norte  Web app  2025',
      '03  Field Notes  2024',
    ]) {
      expect(outputTexts(terminal), `work output includes ${line}`).toContain(line);
    }

    await runCommand(terminal, 'services S.02');
    for (const line of [
      'S.02  Web apps',
      'Custom tools shaped around how your business actually works — dashboards, booking, internal systems.',
      '+ Dashboards & reports',
      '+ Internal management systems',
      '+ Integrations (payments, cloud, etc.)',
    ]) {
      expect(outputTexts(terminal), `services output includes ${line}`).toContain(line);
    }

    const outputsBeforeAbout = outputTexts(terminal).length;
    await runCommand(terminal, 'about');
    const aboutOutputs = outputTexts(terminal).slice(outputsBeforeAbout);
    for (const line of [
      'Modern stack, direct communication.',
      'Role: Freelance web developer',
      'Location: Brazil — working remotely',
      'Languages: English, Portuguese',
    ]) {
      expect(aboutOutputs, `about output includes ${line}`).toContain(line);
    }
    expect(
      aboutOutputs.some((output) => output.includes('Stack:')),
      'about output omits the Stack fact',
    ).toBe(false);

    await runCommand(terminal, 'stack');
    for (const line of [
      'frameworks: Astro, Svelte',
      'languages: TypeScript, JavaScript, Python',
      'styling: Tailwind CSS',
      'cms: Directus',
      'baas: Supabase',
      'database: PostgreSQL',
      'deployment: Netlify',
      'design: Figma',
    ]) {
      expect(outputTexts(terminal), `stack output includes ${line}`).toContain(line);
    }

    await runCommand(terminal, 'contact');
    for (const line of [
      'Prefer a direct message? Reach out on GitHub or LinkedIn.',
      'GitHub: https://github.com/vitormisumi',
      'LinkedIn: https://www.linkedin.com/in/vitormisumi',
    ]) {
      expect(outputTexts(terminal), `contact output includes ${line}`).toContain(line);
    }

    await runCommand(terminal, 'status');
    const statusLine = lastOutput(terminal);
    expect(statusLine).toHaveClass('terminal-output', 'terminal-status');
    expect(statusLine.querySelector('.terminal-ok')).toHaveAttribute('aria-hidden', 'true');
    expect(statusLine).toHaveTextContent(
      'available for new projects · Mode: Light · Color scheme: Bone & Forest · Language: English',
    );

    await runCommand(terminal, 'whoami');
    expect(lastOutput(terminal)).toHaveTextContent('vitor misumi — web developer');

    await runCommand(terminal, 'cat services.json');
    expect(lastOutput(terminal)).toHaveTextContent(t.terminal.servicesJson);
  },
};

export const NavigationEffects = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { terminal } = await readyTerminal();
    const matchMediaMock = mockMatchMedia();
    const openCalls: Array<{ url: string; target: string; features: string }> = [];
    const openSpy = spyOn(window, 'open').mockImplementation((url, target, features) => {
      openCalls.push({
        url: url === undefined ? '' : String(url),
        target: target ?? '',
        features: features ?? '',
      });
      return null;
    });

    const scrollCalls: Array<{ target: Element; options: unknown }> = [];
    const recordScroll = (target: Element) => (arg?: boolean | ScrollIntoViewOptions) => {
      scrollCalls.push({ target, options: arg });
    };

    const workSection = document.createElement('section');
    workSection.id = 'work';
    workSection.setAttribute('aria-label', 'Work stub');
    workSection.scrollIntoView = recordScroll(workSection);

    const galleryRow = document.createElement('button');
    galleryRow.type = 'button';
    galleryRow.dataset.projectId = '102';
    galleryRow.dataset.projectSelect = '102';
    galleryRow.setAttribute('aria-expanded', 'false');
    let galleryClicks = 0;
    galleryRow.addEventListener('click', () => {
      galleryClicks += 1;
      galleryRow.setAttribute('aria-expanded', 'true');
    });
    galleryRow.scrollIntoView = recordScroll(galleryRow);

    const linkRow = document.createElement('a');
    linkRow.dataset.projectId = '101';
    linkRow.href = 'https://example.com/aurora';
    linkRow.scrollIntoView = recordScroll(linkRow);

    document.body.append(workSection, galleryRow, linkRow);

    try {
      await runCommand(terminal, 'open work');
      expect(lastOutput(terminal)).toHaveTextContent('opening work…');
      expect(scrollCalls.at(-1)?.target, 'open work scrolls the work section').toBe(workSection);
      expect(scrollCalls.at(-1)?.options, 'open work scrolls to the section start').toEqual({
        behavior: 'smooth',
        block: 'start',
      });

      matchMediaMock.setReducedMotion(true);
      await runCommand(terminal, 'open work');
      expect(
        scrollCalls.at(-1)?.options,
        'reduced motion scrolls the section without smooth animation',
      ).toEqual({ behavior: 'auto', block: 'start' });
      matchMediaMock.setReducedMotion(false);

      expect(galleryRow).toHaveAttribute('aria-expanded', 'false');
      await runCommand(terminal, 'open 2');
      expect(lastOutput(terminal)).toHaveTextContent('opening project: Clínica Norte');
      expect(galleryClicks, 'collapsed gallery row is clicked once').toBe(1);
      expect(galleryRow).toHaveAttribute('aria-expanded', 'true');
      expect(scrollCalls.at(-1)?.target, 'gallery row is scrolled into view').toBe(galleryRow);
      expect(scrollCalls.at(-1)?.options, 'gallery row scrolls to the center').toEqual({
        block: 'center',
      });

      await runCommand(terminal, 'open clinica norte');
      expect(lastOutput(terminal)).toHaveTextContent('opening project: Clínica Norte');
      expect(galleryClicks, 'expanded gallery row is not clicked again').toBe(1);
      expect(scrollCalls.at(-1)?.target).toBe(galleryRow);

      await runCommand(terminal, 'open 1');
      expect(lastOutput(terminal)).toHaveTextContent('opening project: Studio Aurora');
      expect(openCalls.at(-1), 'link-only project opens its website').toEqual({
        url: 'https://example.com/aurora',
        target: '_blank',
        features: 'noopener,noreferrer',
      });
      expect(scrollCalls.at(-1)?.target, 'link-only project scrolls its row').toBe(linkRow);
      expect(scrollCalls.at(-1)?.options).toEqual({ block: 'center' });

      const scrollCountBeforeGithub = scrollCalls.length;
      await runCommand(terminal, 'open github');
      expect(lastOutput(terminal)).toHaveTextContent('opening GitHub…');
      expect(openCalls.at(-1), 'open github opens the social profile').toEqual({
        url: 'https://github.com/vitormisumi',
        target: '_blank',
        features: 'noopener,noreferrer',
      });
      expect(scrollCalls.length, 'social link does not scroll a project row').toBe(
        scrollCountBeforeGithub,
      );

      const openCountBeforeStatic = openCalls.length;
      const scrollCountBeforeStatic = scrollCalls.length;
      await runCommand(terminal, 'open 3');
      expect(lastOutput(terminal)).toHaveTextContent('opening project: Field Notes');
      expect(openCalls.length, 'static project without a link does not open a window').toBe(
        openCountBeforeStatic,
      );
      expect(scrollCalls.length, 'missing project row does not throw or scroll').toBe(
        scrollCountBeforeStatic,
      );

      const scrollCountBeforeMissingSection = scrollCalls.length;
      await runCommand(terminal, 'open about');
      expect(lastOutput(terminal)).toHaveTextContent('opening about…');
      expect(scrollCalls.length, 'missing section does not throw or scroll').toBe(
        scrollCountBeforeMissingSection,
      );
    } finally {
      openSpy.mockRestore();
      matchMediaMock.restore();
      workSection.remove();
      galleryRow.remove();
      linkRow.remove();
    }
  },
};

export const ThemeCommand = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { terminal } = await readyTerminal();
    const root = document.documentElement;
    const previous = captureRootTheme();
    const matchMediaMock = mockMatchMedia();
    let events = 0;
    const onChange = () => {
      events += 1;
    };
    document.addEventListener(THEME_CHANGE_EVENT, onChange);
    try {
      expect(root.dataset.mode).toBe('light');
      expect(root.dataset.palette).toBe('bone');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
      expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBeNull();

      await runCommand(terminal, 'theme dark');
      expect(lastOutput(terminal)).toHaveTextContent('theme mode set to Dark');
      expect(root.dataset.mode).toBe('dark');
      expect(root.dataset.theme).toBe('dark');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
      expect(events, 'theme mode change dispatches a change event').toBe(1);

      await runCommand(terminal, 'theme copper');
      expect(lastOutput(terminal)).toHaveTextContent('color scheme set to Ink & Copper');
      expect(root.dataset.palette).toBe('copper');
      expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('copper');
      expect(events, 'palette change dispatches a change event').toBe(2);

      await runCommand(terminal, 'status');
      expect(lastOutput(terminal)).toHaveTextContent(
        'available for new projects · Mode: Dark · Color scheme: Ink & Copper · Language: English',
      );

      await runCommand(terminal, 'theme neon');
      const invalid = lastError(terminal);
      expect(invalid, 'invalid theme value renders an error').toBeDefined();
      expect(invalid).toHaveClass('terminal-error');
      expect(invalid).toHaveTextContent(
        'unknown theme value: neon. valid: light, dark, system, bone, grey, blueprint, copper',
      );
      expect(events, 'invalid theme value dispatches no event').toBe(2);
      expect(root.dataset.mode).toBe('dark');
      expect(root.dataset.palette).toBe('copper');

      matchMediaMock.setDark(true);
      await runCommand(terminal, 'theme system');
      expect(lastOutput(terminal)).toHaveTextContent('theme mode set to System');
      expect(root.dataset.mode).toBe('system');
      expect(root.dataset.theme, 'system mode follows prefers-color-scheme').toBe('dark');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
      expect(events, 'system mode change dispatches a change event').toBe(3);
    } finally {
      document.removeEventListener(THEME_CHANGE_EVENT, onChange);
      matchMediaMock.restore();
      restoreRootTheme(previous);
    }
  },
};

export const LanguageCommand = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { terminal } = await readyTerminal();
    const switcher = document.createElement('div');
    switcher.className = 'lang-switch';
    const anchor = document.createElement('a');
    anchor.href = '/pt/';
    anchor.hreflang = 'pt';
    anchor.textContent = 'PT';
    let clicks = 0;
    let prevented = 0;
    anchor.addEventListener('click', (event) => {
      event.preventDefault();
      clicks += 1;
      prevented += 1;
    });
    switcher.append(anchor);
    document.body.append(switcher);
    try {
      await runCommand(terminal, 'lang pt');
      expect(lastOutput(terminal)).toHaveTextContent('switching language to Portuguese');
      expect(clicks, 'lang pt clicks the Portuguese language switch').toBe(1);
      expect(prevented, 'language switch click is prevented in the story').toBe(1);

      await runCommand(terminal, 'lang en');
      expect(lastOutput(terminal)).toHaveTextContent('already using English');
      expect(clicks, 'same-language command does not click the switch').toBe(1);

      await runCommand(terminal, 'lang fr');
      const invalid = lastError(terminal);
      expect(invalid, 'invalid language renders an error').toBeDefined();
      expect(invalid).toHaveClass('terminal-error');
      expect(invalid).toHaveTextContent('unknown language: fr. valid: en, pt');
      expect(clicks, 'invalid language does not click the switch').toBe(1);

      await runCommand(terminal, 'lang');
      expect(lastOutput(terminal)).toHaveTextContent('language: English');
    } finally {
      switcher.remove();
    }
  },
};

export const HistoryAndCompletion = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { t, terminal } = await readyTerminal();
    const input = terminalInput(terminal);
    const history = terminalHistory(terminal);

    await runCommand(terminal, 'help');
    await runCommand(terminal, 'work');
    await runCommand(terminal, 'status');
    expect(input.value).toBe('');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    expect(input.value).toBe('status');
    expect(input.selectionStart).toBe('status'.length);
    expect(document.activeElement).toBe(input);

    await userEvent.keyboard('{ArrowUp}');
    expect(input.value).toBe('work');
    expect(input.selectionStart).toBe('work'.length);

    await userEvent.keyboard('{ArrowUp}');
    expect(input.value).toBe('help');
    expect(input.selectionStart).toBe('help'.length);

    await userEvent.keyboard('{ArrowUp}');
    expect(input.value, 'ArrowUp at the oldest command stays put').toBe('help');

    await userEvent.keyboard('{ArrowDown}');
    expect(input.value).toBe('work');
    expect(input.selectionStart).toBe('work'.length);

    await userEvent.keyboard('{ArrowDown}');
    expect(input.value).toBe('status');
    expect(input.selectionStart).toBe('status'.length);

    await userEvent.keyboard('{ArrowDown}');
    expect(input.value, 'ArrowDown past the newest command clears the input').toBe('');
    expect(input.selectionStart).toBe(0);

    await userEvent.keyboard('{ArrowUp}');
    expect(input.value).toBe('status');

    await userEvent.clear(input);
    const lineCountBeforeBlank = history.querySelectorAll(
      '.terminal-line, .terminal-output',
    ).length;
    await userEvent.keyboard('{Enter}');
    expect(input.value).toBe('');
    expect(
      history.querySelectorAll('.terminal-line, .terminal-output').length,
      'blank submit adds no lines',
    ).toBe(lineCountBeforeBlank);

    await userEvent.clear(input);
    await userEvent.type(input, 'he');
    await userEvent.keyboard('{Tab}');
    expect(input.value).toBe('help ');
    expect(input.selectionStart).toBe('help '.length);
    expect(document.activeElement, 'Tab completion keeps input focus').toBe(input);

    await userEvent.clear(input);
    await userEvent.type(input, 'open w');
    await userEvent.keyboard('{Tab}');
    expect(input.value).toBe('open work');
    expect(input.selectionStart).toBe('open work'.length);
    expect(document.activeElement).toBe(input);

    await userEvent.clear(input);
    await userEvent.type(input, 'open ');
    const hintCountBefore = history.querySelectorAll('.terminal-hint').length;
    await userEvent.keyboard('{Tab}');
    expect(input.value, 'ambiguous Tab completion leaves the input untouched').toBe('open ');
    expect(document.activeElement).toBe(input);
    const hints = Array.from(history.querySelectorAll<HTMLElement>('.terminal-hint'));
    expect(hints, 'ambiguous Tab completion appends one hint line').toHaveLength(
      hintCountBefore + 1,
    );
    const hintText = hints.at(-1)?.textContent ?? '';
    expect(
      hintText.startsWith(t.terminal.messages.completions.replace('{matches}', '')),
      'hint uses the localized completions message',
    ).toBe(true);
    expect(hintText).toContain('open work');
    expect(hintText).toContain('open github');
    expect(hintText).toContain('open 01  open 02');

    const afterTerminal = document.createElement('button');
    afterTerminal.type = 'button';
    afterTerminal.textContent = 'After terminal';
    terminal.insertAdjacentElement('afterend', afterTerminal);
    try {
      await userEvent.click(input);
      await userEvent.clear(input);
      await userEvent.keyboard('{Tab}');
      expect(input.value, 'Tab on empty input leaves the input untouched').toBe('');
      expect(document.activeElement, 'Tab on empty input moves focus normally').toBe(afterTerminal);

      await userEvent.click(input);
      await userEvent.clear(input);
      await userEvent.type(input, 'zzz');
      const hintsBeforeNoMatch = history.querySelectorAll('.terminal-hint').length;
      await userEvent.keyboard('{Tab}');
      expect(input.value, 'Tab with no matches leaves the input untouched').toBe('zzz');
      expect(history.querySelectorAll('.terminal-hint')).toHaveLength(hintsBeforeNoMatch);
      expect(document.activeElement, 'Tab with no matches moves focus normally').toBe(
        afterTerminal,
      );
    } finally {
      afterTerminal.remove();
    }
  },
};

export const ClearAndErrors = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { t, terminal } = await readyTerminal();
    const history = terminalHistory(terminal);
    const input = terminalInput(terminal);

    await runCommand(terminal, 'whoami');
    expect(history.querySelectorAll('.terminal-line, .terminal-output').length).toBeGreaterThan(6);

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'clear{Enter}');
    expect(input.value).toBe('');
    const linesAfterClear = Array.from(
      history.querySelectorAll<HTMLElement>('.terminal-line, .terminal-output'),
    );
    expect(linesAfterClear, 'clear leaves only the hint line').toHaveLength(1);
    expect(linesAfterClear[0]).toHaveClass('terminal-output', 'terminal-hint');
    expect(linesAfterClear[0]).toHaveTextContent(t.terminal.helpHint);
    expect(history.querySelectorAll('.terminal-line')).toHaveLength(0);

    const hintsBeforeUnknown = history.querySelectorAll('.terminal-hint').length;
    await runCommand(terminal, 'nope');
    expect(history.querySelectorAll('.terminal-hint')).toHaveLength(hintsBeforeUnknown + 1);

    const errorCases: Array<{ command: string; expected: string }> = [
      { command: 'nope', expected: 'unknown command: nope' },
      { command: 'open nowhere', expected: 'open: unknown target: nowhere' },
      { command: 'services S.99', expected: 'service not found: s.99' },
      {
        command: 'theme neon',
        expected:
          'unknown theme value: neon. valid: light, dark, system, bone, grey, blueprint, copper',
      },
      { command: 'lang fr', expected: 'unknown language: fr. valid: en, pt' },
      { command: 'cat nope', expected: 'cat: file not found: nope' },
    ];
    for (const { command, expected } of errorCases) {
      await runCommand(terminal, command);
      const error = lastError(terminal);
      expect(error, `error line for ${command}`).toBeDefined();
      expect(error).toHaveClass('terminal-output', 'terminal-error');
      expect(error).toHaveTextContent(expected);
    }

    await runCommand(terminal, 'cat <img src=x onerror=alert(1)>');
    const injectionError = lastError(terminal);
    expect(injectionError, 'HTML-like cat argument renders an error').toBeDefined();
    expect(injectionError?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(history.querySelector('img'), 'HTML in error output is escaped as text').toBeNull();

    await runCommand(terminal, '<b>bold</b>');
    const unknownHtml = lastError(terminal);
    expect(unknownHtml?.textContent).toContain('unknown command: <b>bold</b>');
    expect(history.querySelector('b'), 'HTML in unknown command output is not parsed').toBeNull();
  },
};

export const PortugueseInteractive = {
  args: { lang: 'pt' as Lang },
  play: async () => {
    const { t, terminal } = await readyTerminal('pt');
    const root = document.documentElement;
    const previous = captureRootTheme();
    try {
      const input = terminalInput(terminal, 'pt');
      expect(input).toHaveAttribute('placeholder', t.terminal.placeholder);
      expect(terminal).toHaveAttribute('data-lang', 'pt');

      await runCommand(terminal, 'help', 'pt');
      const helpText = terminalHistory(terminal).textContent ?? '';
      expect(helpText).toContain(t.terminal.commands.help.usage);
      expect(helpText).toContain(t.terminal.commands.help.description);
      expect(helpText).toContain('lista os comandos ou mostra detalhes de um');
      expect(helpText).not.toContain(content.en.terminal.commands.help.description);
      expect(helpText).not.toContain('list commands or show details for one');
      const helpLines = expectHelpLines(terminal, 'pt');
      await expectWrappedHelpDescription(helpLines);

      await runCommand(terminal, 'status', 'pt');
      expect(lastOutput(terminal)).toHaveTextContent(
        'disponível para novos projetos · Modo: Claro · Esquema de cores: Marfim e Floresta · Idioma: Português',
      );
      expect(lastOutput(terminal)).not.toHaveTextContent('available for new projects');
      expect(lastOutput(terminal)).not.toHaveTextContent('Color scheme');

      await runCommand(terminal, 'theme dark', 'pt');
      expect(lastOutput(terminal)).toHaveTextContent('modo do tema definido como Escuro');
      expect(lastOutput(terminal)).not.toHaveTextContent('theme mode set to');
      expect(root.dataset.mode).toBe('dark');
      expect(root.dataset.theme).toBe('dark');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

      await runCommand(terminal, 'theme copper', 'pt');
      expect(lastOutput(terminal)).toHaveTextContent(
        'esquema de cores definido como Tinta e Cobre',
      );
      expect(lastOutput(terminal)).not.toHaveTextContent('color scheme set to');
      expect(root.dataset.palette).toBe('copper');
      expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('copper');

      await runCommand(terminal, 'theme', 'pt');
      const outputs = outputTexts(terminal);
      expect(outputs, 'theme current message is localized').toContain(
        'modo: Escuro · paleta: Tinta e Cobre',
      );
      expect(outputs, 'theme usage message is localized').toContain('uso: theme [modo|paleta]');
      expect(outputs).not.toContain('mode: Dark · palette: Ink & Copper');

      await runCommand(terminal, 'stack', 'pt');
      const stackOutputs = outputTexts(terminal);
      for (const line of [
        'frameworks: Astro, Svelte',
        'linguagens: TypeScript, JavaScript, Python',
        'estilização: Tailwind CSS',
        'cms: Directus',
        'baas: Supabase',
        'banco de dados: PostgreSQL',
        'deploy: Netlify',
        'design: Figma',
      ]) {
        expect(stackOutputs, `stack pt output includes ${line}`).toContain(line);
      }
    } finally {
      restoreRootTheme(previous);
    }
  },
};

export const MobileInteractive = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    const { terminal } = await readyTerminal();
    await settleLayout();
    expectViewport('mobile');
    expectNoHorizontalOverflow();

    const input = terminalInput(terminal);
    const form = terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
    const history = terminalHistory(terminal);
    if (!form) {
      throw new Error('Terminal is missing its form');
    }
    expect(form.hidden).toBe(false);
    expectVisibleInViewport(input);
    expectWithinHorizontally(input, terminal);

    expect(
      getComputedStyle(input).fontSize,
      'mobile terminal input is 16px to prevent iOS focus zoom',
    ).toBe('16px');
    expect(
      form.getBoundingClientRect().height,
      'mobile terminal form keeps a 44px touch target',
    ).toBeGreaterThanOrEqual(44);

    const historyStyle = getComputedStyle(history);
    expect(historyStyle.overflowY, 'terminal history scrolls vertically').toBe('auto');
    expect(historyStyle.maxHeight, 'terminal history height is bounded on mobile').toBe('256px');
    expect(history.getBoundingClientRect().height).toBeLessThanOrEqual(257);
    expect(history.getBoundingClientRect().height).toBeGreaterThan(0);

    await runCommand(terminal, 'help');
    await runCommand(terminal, 'cat services.json');
    await settleLayout();

    expectNoHorizontalOverflow();
    const { lines } = terminalParts();
    expectTerminalLinesContained(terminal, lines);
    expect(history.scrollTop, 'history scrolls to the bottom after a command').toBeGreaterThan(0);
    expect(history.getBoundingClientRect().height).toBeLessThanOrEqual(257);
    expect(
      getComputedStyle(input).fontSize,
      'mobile terminal input stays 16px after commands',
    ).toBe('16px');
    expect(form.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    expect(history.querySelectorAll('.terminal-line, .terminal-output').length).toBeGreaterThan(6);
  },
};

export const KeyboardFocus = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { t, terminal } = await readyTerminal();
    await settleLayout();
    const input = terminalInput(terminal);
    const history = terminalHistory(terminal);

    expect(screen.getByRole('textbox', { name: t.terminal.inputLabel })).toBe(input);
    expect(input).toHaveAttribute('placeholder', t.terminal.placeholder);
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('name', 'command');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('autocapitalize', 'off');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).toHaveAttribute('spellcheck', 'false');
    expect(input).toHaveAttribute('enterkeyhint', 'send');
    expect(input).toHaveAttribute('autofocus');
    const label = terminal.querySelector<HTMLLabelElement>(`label[for="${input.id}"]`);
    expect(label, 'input has a matching label').not.toBeNull();
    expect(label).toHaveClass('visually-hidden');
    expect(label).toHaveTextContent(t.terminal.inputLabel);

    const form = terminal.querySelector<HTMLFormElement>('[data-terminal-form]');
    if (!form) {
      throw new Error('Terminal is missing its form');
    }
    const transparent = 'rgba(0, 0, 0, 0)';
    const expectBorderlessInput = () => {
      const style = getComputedStyle(input);
      for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
        expect(
          Number.parseFloat(style[`border${side}Width`]),
          `input ${side.toLowerCase()} border has zero width`,
        ).toBe(0);
      }
      expect(style.outlineStyle, 'input has no focus outline').toBe('none');
    };
    const expectTransparentChrome = (state: string) => {
      expect(
        getComputedStyle(form).backgroundColor,
        `${state} terminal form row has a transparent background`,
      ).toBe(transparent);
      expect(
        getComputedStyle(input).backgroundColor,
        `${state} terminal input has a transparent background`,
      ).toBe(transparent);
    };

    expect(document.activeElement, 'autofocused terminal input is the initial active element').toBe(
      input,
    );
    expect(form.matches(':focus-within'), 'terminal form is focused on load').toBe(true);
    expectBorderlessInput();
    expectTransparentChrome('focused');

    input.blur();
    expect(document.activeElement).not.toBe(input);
    expectTransparentChrome('blurred');

    let tabs = 0;
    while (document.activeElement !== input && tabs < 4) {
      await userEvent.tab();
      tabs += 1;
    }
    expect(document.activeElement, 'tab reaches the terminal input').toBe(input);
    expect(input.matches(':focus-visible'), 'input matches :focus-visible').toBe(true);
    expectBorderlessInput();
    expectTransparentChrome('keyboard-focused');

    const output = history.querySelector<HTMLElement>('.terminal-output');
    if (!output) {
      throw new Error('Terminal is missing its static output');
    }
    input.blur();
    expect(document.activeElement).not.toBe(input);
    await userEvent.click(output);
    expect(document.activeElement, 'clicking terminal history focuses the input').toBe(input);
    expectBorderlessInput();
    expectTransparentChrome('click-focused');

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(output);
    selection?.removeAllRanges();
    selection?.addRange(range);
    try {
      expect(selection?.toString().length ?? 0).toBeGreaterThan(0);
      input.blur();
      output.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      expect(
        document.activeElement,
        'clicking with selected text does not steal focus into the input',
      ).not.toBe(input);
      expectTransparentChrome('after selection click');
    } finally {
      selection?.removeAllRanges();
    }

    input.blur();
    let retabs = 0;
    while (document.activeElement !== input && retabs < 4) {
      await userEvent.tab();
      retabs += 1;
    }
    expect(document.activeElement).toBe(input);
    expect(input.matches(':focus-visible')).toBe(true);
    expectBorderlessInput();
    expectTransparentChrome('refocused');
  },
};
