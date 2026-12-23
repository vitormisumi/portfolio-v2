import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content } from '../content/site';
import * as stories from './Hero.stories';
import { terminalStoryProjects } from './terminal-fixtures';

const { English, Portuguese } = composeStories(stories);

test('Hero English renders heading, name, copy, CTAs and terminal card', async () => {
  await renderStory(English);
  const t = content.en;

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);

  const subheading = screen.getByRole('heading', { level: 2 });
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.tag)).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.lead)).toBeInTheDocument();

  expect(within(hero).getByRole('link', { name: t.hero.ctaPrimary })).toHaveAttribute(
    'href',
    '#contact',
  );
  expect(within(hero).getByRole('link', { name: t.hero.ctaSecondary })).toHaveAttribute(
    'href',
    '#work',
  );

  const terminal = within(hero).getByRole('complementary', { name: 'Terminal' });
  expect(terminal).toHaveTextContent(t.terminal.path);
  expect(terminal).toHaveTextContent(t.terminal.whoami);
  expect(terminal).toHaveTextContent(t.terminal.whoamiOut);
  expect(terminal).toHaveTextContent(t.terminal.statusOut);
  expect(terminal).not.toHaveTextContent(content.pt.terminal.whoamiOut);
  expect(terminal).not.toHaveTextContent(content.pt.terminal.statusOut);
});

test('Hero Portuguese renders translated heading, name, copy, CTAs and terminal card', async () => {
  await renderStory(Portuguese);
  const t = content.pt;

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);

  const subheading = screen.getByRole('heading', { level: 2 });
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.tag)).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.lead)).toBeInTheDocument();

  expect(within(hero).getByRole('link', { name: t.hero.ctaPrimary })).toHaveAttribute(
    'href',
    '#contact',
  );
  expect(within(hero).getByRole('link', { name: t.hero.ctaSecondary })).toHaveAttribute(
    'href',
    '#work',
  );

  const terminal = within(hero).getByRole('complementary', { name: 'Terminal' });
  expect(terminal).toHaveTextContent(t.terminal.path);
  expect(terminal).toHaveTextContent(t.terminal.whoami);
  expect(terminal).toHaveTextContent(t.terminal.whoamiOut);
  expect(terminal).toHaveTextContent(t.terminal.statusOut);
  expect(terminal).not.toHaveTextContent(content.en.terminal.whoamiOut);
  expect(terminal).not.toHaveTextContent(content.en.terminal.statusOut);
});

test('Hero passes the project list to the terminal card data script', async () => {
  await renderStory(English);
  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toHaveAttribute('data-terminal');
  expect(terminal).toHaveAttribute('data-lang', 'en');
  const dataScript = terminal.querySelector<HTMLScriptElement>('script[data-terminal-data]');
  expect(dataScript).not.toBeNull();
  const data = JSON.parse(dataScript?.textContent ?? '');
  expect(data.lang).toBe('en');
  expect(data.projects.map((project: { id: number }) => project.id)).toEqual(
    terminalStoryProjects.map((project) => project.id),
  );
  expect(data.projects.map((project: { hasGallery: boolean }) => project.hasGallery)).toEqual([
    false,
    true,
    false,
  ]);
});
