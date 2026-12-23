import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import type { WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './Hero.stories';
import { heroNoImageProjects, heroPtProjects, heroWorkProjects } from './hero-fixtures';

const { English, Portuguese, NoProjectImages } = composeStories(stories);

function imageProjects(projects: WorkProject[]): WorkProject[] {
  return projects.filter((project) => project.images.length > 0).slice(0, 3);
}

function assertHero(lang: Lang, otherLang: Lang, projects: WorkProject[]) {
  const t = content[lang];
  const other = content[otherLang];

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);

  const subheading = screen.getByRole('heading', { level: 2 });
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toBeInTheDocument();
  expect(hero).not.toHaveClass('hero--solo');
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

  const preview = within(hero).getByRole('complementary', {
    name: t.hero.workPreview.label,
  });
  expect(preview).toHaveClass('hero-work-preview');
  expect(preview).toHaveTextContent(t.hero.workPreview.label);

  const selected = imageProjects(projects);
  expect(selected).toHaveLength(3);
  const mainProject = selected[0]!;
  const mainFigure = preview.querySelector('.hero-work-main');
  expect(mainFigure).not.toBeNull();
  const mainImage = mainFigure!.querySelector<HTMLImageElement>('img');
  expect(mainImage).not.toBeNull();
  expect(mainImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${mainProject.title}`);
  expect(mainFigure!.querySelector('.hero-work-main-title')).toHaveTextContent(mainProject.title);
  expect(mainFigure!.querySelector('.hero-work-main-caption')).toHaveTextContent(mainProject.title);

  const thumbs = Array.from(preview.querySelectorAll<HTMLElement>('.hero-work-thumb'));
  expect(thumbs).toHaveLength(2);
  thumbs.forEach((thumb, index) => {
    const project = selected[index + 1]!;
    const image = thumb.querySelector<HTMLImageElement>('img');
    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${project.title}`);
    expect(thumb.querySelector('.hero-work-thumb-caption')).toHaveTextContent(project.title);
  });

  for (const image of Array.from(preview.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }

  expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).not.toBeInTheDocument();
  expect(hero.querySelector('.terminal-card')).toBeNull();
  expect(within(hero).queryByText(other.hero.headline)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.lead)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.workPreview.label)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.ctaPrimary)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.ctaSecondary)).not.toBeInTheDocument();
  expect(hero).not.toHaveTextContent(other.hero.headline);
  expect(hero).not.toHaveTextContent(other.hero.lead);
  expect(hero).not.toHaveTextContent(other.hero.workPreview.label);
}

test('Hero English renders heading, name, copy, CTAs and work preview', async () => {
  await renderStory(English);
  assertHero('en', 'pt', heroWorkProjects);
});

test('Hero Portuguese renders translated heading, name, copy, CTAs and work preview', async () => {
  await renderStory(Portuguese);
  assertHero('pt', 'en', heroPtProjects);
});

test('Hero falls back to a single column when no project has images', async () => {
  expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
  await renderStory(NoProjectImages);
  const t = content.en;

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toHaveClass('hero');
  expect(hero).toHaveClass('hero--solo');
  expect(hero.querySelector('.hero-work-preview')).toBeNull();
  expect(
    within(hero).queryByRole('complementary', { name: t.hero.workPreview.label }),
  ).not.toBeInTheDocument();
  expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).not.toBeInTheDocument();
  expect(hero.querySelector('.terminal-card')).toBeNull();
  expect(hero.querySelectorAll('img')).toHaveLength(0);

  expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent(t.hero.headline);
  expect(within(hero).getByRole('heading', { level: 2 })).toHaveTextContent(t.hero.name);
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
});
