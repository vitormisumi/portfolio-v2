import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type Lang } from '../content/site';
import * as stories from './Work.stories';

const { English, Portuguese } = composeStories(stories);

function assertWork(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];

  const section = screen.getByRole('region', { name: t.work.title });
  expect(section).toHaveAttribute('id', 'work');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.work.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.work.label)).toBeInTheDocument();
  expect(within(section).getByText(t.work.range)).toBeInTheDocument();
  expect(within(section).getByText(t.work.intro)).toBeInTheDocument();

  const rows = Array.from(section.querySelectorAll('.work-row'));
  expect(rows).toHaveLength(t.projects.length);

  const linkedRows = rows.filter((row) => row.tagName === 'A');
  expect(linkedRows).toHaveLength(t.projects.filter((project) => project.link).length);

  t.projects.forEach((project, i) => {
    const row = rows[i]!;
    const index = String(i + 1).padStart(2, '0');

    expect(row).toHaveTextContent(index);
    expect(row).toHaveTextContent(project.title);
    expect(row).toHaveTextContent(project.description);
    expect(row).toHaveTextContent(project.category);
    expect(row).toHaveTextContent(project.year);

    const indexEl = row.querySelector('.work-index');
    expect(indexEl).toHaveTextContent(index);
    expect(indexEl).toHaveAttribute('aria-hidden', 'true');

    if (i === 0) {
      expect(row).toHaveClass('featured');
    } else {
      expect(row).not.toHaveClass('featured');
    }

    if (project.link) {
      expect(row.tagName).toBe('A');
      expect(row).toHaveAttribute('href', project.link);
      expect(row).toHaveAttribute('target', '_blank');
      expect(row).toHaveAttribute('rel', 'noopener');
      expect(row).toHaveClass('work-row--link');
    } else {
      expect(row.tagName).not.toBe('A');
      expect(row.tagName).toBe('ARTICLE');
      expect(row).toHaveClass('work-row--static');
      expect(within(row as HTMLElement).queryByRole('link')).not.toBeInTheDocument();
    }
  });

  expect(screen.queryByRole('region', { name: other.work.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.intro)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.label)).not.toBeInTheDocument();
}

test('Work English renders heading, metadata and project rows', async () => {
  await renderStory(English);
  assertWork('en', 'pt');
});

test('Work Portuguese renders localized heading, metadata and project rows', async () => {
  await renderStory(Portuguese);
  assertWork('pt', 'en');
});
