import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type Lang } from '../content/site';
import * as stories from './About.stories';
import { terminalStoryProjects } from './terminal-fixtures';

const { English, Portuguese } = composeStories(stories);

function assertAbout(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];

  const section = screen.getByRole('region', { name: t.about.title });
  expect(section).toHaveAttribute('id', 'about');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.about.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.about.label)).toBeInTheDocument();

  const paragraphs = Array.from(section.querySelectorAll('.about-paragraph'));
  expect(paragraphs).toHaveLength(t.about.paragraphs.length);
  expect(paragraphs.map((paragraph) => paragraph.textContent)).toEqual(t.about.paragraphs);

  expect(section.querySelector('dl')).toBeNull();
  expect(
    section.querySelector('.about-facts, .about-fact, .about-fact-label, .about-fact-value'),
  ).toBeNull();
  expect(within(section).queryByRole('term')).not.toBeInTheDocument();
  expect(within(section).queryByRole('definition')).not.toBeInTheDocument();

  const terminal = within(section).getByRole('complementary', { name: 'Terminal' });
  expect(terminal).toHaveAttribute('data-terminal');
  expect(terminal).toHaveAttribute('data-lang', lang);
  expect(terminal).toHaveTextContent(t.terminal.path);
  expect(terminal).toHaveTextContent(t.terminal.whoami);
  expect(terminal).toHaveTextContent(t.terminal.whoamiOut);
  expect(terminal).toHaveTextContent(t.terminal.statusOut);
  expect(terminal).not.toHaveTextContent(other.terminal.whoamiOut);
  expect(terminal).not.toHaveTextContent(other.terminal.statusOut);

  expect(screen.queryByRole('region', { name: other.about.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.label)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.paragraphs[0]!)).not.toBeInTheDocument();
}

test('About English renders heading, paragraphs and terminal card', async () => {
  await renderStory(English);
  assertAbout('en', 'pt');
});

test('About Portuguese renders localized heading, paragraphs and terminal card', async () => {
  await renderStory(Portuguese);
  assertAbout('pt', 'en');
});

test('About passes the project list to the terminal card data script', async () => {
  await renderStory(English);
  const region = screen.getByRole('region', { name: content.en.about.title });
  const terminal = within(region).getByRole('complementary', { name: 'Terminal' });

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
