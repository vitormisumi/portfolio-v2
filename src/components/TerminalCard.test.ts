import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type Lang } from '../content/site';
import { toTerminalProjects } from '../scripts/terminal';
import * as stories from './TerminalCard.stories';
import { terminalStoryProjects } from './terminal-fixtures';

const { English, Portuguese } = composeStories(stories);

test('TerminalCard English renders terminal output', async () => {
  await renderStory(English);

  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toBeInTheDocument();
  expect(terminal).toHaveTextContent('~/studio');
  expect(terminal).toHaveTextContent('$ whoami');
  expect(terminal).toHaveTextContent('vitor misumi — web developer');
  expect(terminal).toHaveTextContent('available for new projects');
  expect(terminal).not.toHaveTextContent('desenvolvedor web');
});

test('TerminalCard Portuguese renders terminal output', async () => {
  await renderStory(Portuguese);

  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toBeInTheDocument();
  expect(terminal).toHaveTextContent('~/studio');
  expect(terminal).toHaveTextContent('$ whoami');
  expect(terminal).toHaveTextContent('vitor misumi — desenvolvedor web');
  expect(terminal).toHaveTextContent('disponível para novos projetos');
  expect(terminal).not.toHaveTextContent('available for new projects');
});

test('TerminalCard renders three traffic-light dots', async () => {
  await renderStory(English);

  const terminal = screen.getByRole('complementary', { name: 'Terminal' });
  const dots = terminal.querySelector('.terminal-dots');

  expect(dots).toHaveAttribute('aria-hidden', 'true');
  expect(dots?.querySelectorAll('.terminal-dot')).toHaveLength(3);
  expect(dots?.querySelector('.terminal-dot--red')).toBeInTheDocument();
  expect(dots?.querySelector('.terminal-dot--yellow')).toBeInTheDocument();
  expect(dots?.querySelector('.terminal-dot--green')).toBeInTheDocument();
});

function assertStaticFallback(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];
  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toHaveAttribute('data-terminal');
  expect(terminal).toHaveAttribute('data-lang', lang);
  expect(terminal).toHaveTextContent(t.terminal.path);

  const log = terminal.querySelector<HTMLElement>('.terminal-history');
  expect(log).not.toBeNull();
  expect(log).toHaveAttribute('role', 'log');
  expect(log).toHaveAttribute('aria-live', 'polite');
  expect(log).toHaveAttribute('aria-relevant', 'additions');
  expect(log).toHaveAttribute('aria-label', t.terminal.outputLabel);
  expect(log).toHaveAttribute('tabindex', '0');
  expect(log).toHaveAttribute('data-terminal-history');
  expect(screen.getByRole('log', { name: t.terminal.outputLabel })).toBe(log);

  expect(log).toHaveTextContent('$ whoami');
  expect(log).toHaveTextContent(t.terminal.whoamiOut);
  expect(log).toHaveTextContent(t.terminal.catCmd);
  expect(log).toHaveTextContent(t.terminal.servicesJson);
  expect(log).toHaveTextContent(t.terminal.statusCmd);
  expect(log).toHaveTextContent(t.terminal.statusOut);
  expect(log).not.toHaveTextContent(other.terminal.whoamiOut);
  expect(log).not.toHaveTextContent(other.terminal.statusOut);

  const form = terminal.querySelector<HTMLFormElement>('form.terminal-form');
  expect(form).not.toBeNull();
  expect(form).toHaveAttribute('data-terminal-form');
  expect(form).toHaveAttribute('hidden');
  expect(form?.hidden).toBe(true);

  const input = within(form!).getByLabelText(t.terminal.inputLabel) as HTMLInputElement;
  expect(input).toBeInstanceOf(HTMLInputElement);
  expect(input.id).toMatch(new RegExp(`^terminal-input-${lang}-`));
  expect(input).toHaveAttribute('data-terminal-input');
  expect(input).toHaveAttribute('type', 'text');
  expect(input).toHaveAttribute('name', 'command');
  expect(input).toHaveAttribute('placeholder', t.terminal.placeholder);
  expect(input).toHaveAttribute('autocomplete', 'off');
  expect(input).toHaveAttribute('autocapitalize', 'off');
  expect(input).toHaveAttribute('autocorrect', 'off');
  expect(input).toHaveAttribute('spellcheck', 'false');
  expect(input).toHaveAttribute('enterkeyhint', 'send');
  expect(input).not.toHaveAttribute('autofocus');

  const label = form!.querySelector<HTMLLabelElement>(`label[for="${input.id}"]`);
  expect(label).not.toBeNull();
  expect(label).toHaveClass('visually-hidden');
  expect(label).toHaveTextContent(t.terminal.inputLabel);

  const prompt = form!.querySelector<HTMLElement>('.terminal-prompt');
  expect(prompt).not.toBeNull();
  expect(prompt).toHaveAttribute('aria-hidden', 'true');
  expect(prompt).toHaveTextContent('$');

  const dataScript = terminal.querySelector<HTMLScriptElement>('script[data-terminal-data]');
  expect(dataScript).not.toBeNull();
  expect(dataScript).toHaveAttribute('type', 'application/json');
  expect(dataScript).not.toHaveAttribute('src');
  const expected = JSON.parse(
    JSON.stringify({ lang, projects: toTerminalProjects(terminalStoryProjects) }),
  );
  const parsed = JSON.parse(dataScript!.textContent ?? '');
  expect(parsed).toEqual(expected);
  expect(parsed.projects.map((project: { id: number }) => project.id)).toEqual([101, 102, 103]);
  expect(parsed.projects.map((project: { hasGallery: boolean }) => project.hasGallery)).toEqual([
    false,
    true,
    false,
  ]);

  expect(screen.queryByText('Studio Aurora')).toBeNull();
  expect(screen.queryByText('Clínica Norte')).toBeNull();
  expect(screen.queryByText(/"projects"/)).toBeNull();
}

test('TerminalCard English keeps the static no-JS fallback, accessible log and JSON data script', async () => {
  await renderStory(English);
  assertStaticFallback('en', 'pt');
});

test('TerminalCard Portuguese keeps the static no-JS fallback with localized labels', async () => {
  await renderStory(Portuguese);
  assertStaticFallback('pt', 'en');
});
