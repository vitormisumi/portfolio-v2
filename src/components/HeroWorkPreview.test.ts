import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { directusAssetUrl, type ImagesFrame, type WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './HeroWorkPreview.stories';
import {
  heroEmptyCategoryProjects,
  heroNoImageProjects,
  heroPtProjects,
  heroWorkProjects,
} from './hero-fixtures';

const { English, Portuguese, NoImages, EmptyCategory } = composeStories(stories);

const MAIN_WIDTHS: Record<ImagesFrame, number> = {
  desktop: 1280,
  mobile: 720,
};
const THUMB_WIDTH = 480;

function scaledHeight(image: { width: number; height: number }, width: number): number {
  return Math.round((width * image.height) / image.width);
}

function selectedProjects(projects: WorkProject[]): WorkProject[] {
  return projects.filter((project) => project.images.length > 0).slice(0, 3);
}

function expectedMeta(project: WorkProject): string {
  return [project.category, project.year].filter(Boolean).join(' · ');
}

function assertPreview(lang: Lang, otherLang: Lang, projects: WorkProject[]) {
  const t = content[lang];
  const other = content[otherLang];
  const label = t.hero.workPreview.label;

  const aside = screen.getByRole('complementary', { name: label });
  expect(aside.tagName).toBe('ASIDE');
  expect(aside).toHaveClass('hero-work-preview');
  expect(aside).toHaveAttribute('aria-label', label);

  const visibleLabel = aside.querySelector('.hero-work-label');
  expect(visibleLabel).not.toBeNull();
  expect(visibleLabel).toHaveTextContent(label);
  expect(within(aside).queryByText(other.hero.workPreview.label)).not.toBeInTheDocument();

  expect(aside.querySelectorAll('a, [href]')).toHaveLength(0);
  expect(aside.querySelectorAll('button')).toHaveLength(0);
  expect(aside.querySelectorAll('script, dialog')).toHaveLength(0);

  const selected = selectedProjects(projects);
  expect(selected).toHaveLength(3);

  const mainFigure = aside.querySelector('.hero-work-main');
  expect(mainFigure).not.toBeNull();
  const mainProject = selected[0]!;
  const mainImage = mainProject.images[0]!;
  const mainWidth = MAIN_WIDTHS[mainProject.imagesFrame];
  const mainImg = mainFigure!.querySelector<HTMLImageElement>('img');
  expect(mainImg).not.toBeNull();
  expect(mainImg).toHaveAttribute('src', directusAssetUrl(mainImage.id, { width: mainWidth }));
  expect(mainImg).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${mainProject.title}`);
  expect(mainImg).toHaveAttribute('width', String(mainWidth));
  expect(mainImg).toHaveAttribute('height', String(scaledHeight(mainImage, mainWidth)));
  expect(mainImg).toHaveAttribute('loading', 'eager');
  expect(mainImg).toHaveAttribute('fetchpriority', 'high');
  expect(mainImg).toHaveAttribute('decoding', 'async');

  const mainTitle = mainFigure!.querySelector('.hero-work-main-title');
  expect(mainTitle).toHaveTextContent(mainProject.title);
  const mainMeta = mainFigure!.querySelector('.hero-work-main-meta');
  expect(mainMeta).toHaveTextContent(expectedMeta(mainProject));
  const mainCaption = mainFigure!.querySelector('.hero-work-main-caption');
  expect(mainCaption).toHaveTextContent(mainProject.title);
  expect(mainCaption).toHaveTextContent(expectedMeta(mainProject));

  const thumbsGrid = aside.querySelector('.hero-work-thumbs');
  expect(thumbsGrid).not.toBeNull();
  const thumbFigures = Array.from(aside.querySelectorAll<HTMLElement>('.hero-work-thumb'));
  expect(thumbFigures).toHaveLength(selected.length - 1);
  expect(within(thumbsGrid as HTMLElement).getAllByRole('figure')).toHaveLength(2);

  selected.slice(1).forEach((project, index) => {
    const figure = thumbFigures[index]!;
    const image = project.images[0]!;
    const img = figure.querySelector<HTMLImageElement>('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('src', directusAssetUrl(image.id, { width: THUMB_WIDTH }));
    expect(img).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${project.title}`);
    expect(img).toHaveAttribute('width', String(THUMB_WIDTH));
    expect(img).toHaveAttribute('height', String(scaledHeight(image, THUMB_WIDTH)));
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
    const caption = figure.querySelector('.hero-work-thumb-caption');
    expect(caption).not.toBeNull();
    expect(caption).toHaveTextContent(project.title);
  });

  const loaded = projects.filter((project) => project.images.length > 0);
  const excluded = projects.filter(
    (project) => project.images.length === 0 || loaded.indexOf(project) >= 3,
  );
  expect(excluded.length).toBeGreaterThan(0);
  for (const project of excluded) {
    expect(within(aside).queryByText(project.title)).not.toBeInTheDocument();
  }

  expect(aside).not.toHaveTextContent(other.hero.workPreview.label);
  for (const image of Array.from(aside.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }
}

test('Hero work preview copy is localized in English and Portuguese', () => {
  expect(content.en.hero.workPreview).toEqual({ label: 'Recent work' });
  expect(content.pt.hero.workPreview).toEqual({ label: 'Trabalhos recentes' });
});

test('Hero work preview English renders three image projects with main and thumbnail captions', async () => {
  await renderStory(English);
  assertPreview('en', 'pt', heroWorkProjects);
});

test('Hero work preview Portuguese renders localized labels, captions and alt text', async () => {
  await renderStory(Portuguese);
  assertPreview('pt', 'en', heroPtProjects);
});

test('Hero work preview omits an empty category from the main caption metadata', async () => {
  await renderStory(EmptyCategory);
  const t = content.en;
  const aside = screen.getByRole('complementary', { name: t.hero.workPreview.label });
  const mainProject = selectedProjects(heroEmptyCategoryProjects)[0]!;
  expect(mainProject.category).toBe('');

  const meta = aside.querySelector<HTMLElement>('.hero-work-main-meta');
  expect(meta).not.toBeNull();
  expect(meta).toHaveTextContent('2023');
  expect(meta!.textContent?.trim()).toBe('2023');
  expect(meta!.textContent).not.toContain('·');
  expect(aside.querySelector('.hero-work-main-title')).toHaveTextContent(mainProject.title);
});

test('Hero work preview renders nothing when no project has images', async () => {
  expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
  await renderStory(NoImages);
  expect(document.querySelector('.hero-work-preview')).toBeNull();
  expect(
    screen.queryByRole('complementary', { name: content.en.hero.workPreview.label }),
  ).not.toBeInTheDocument();
  expect(document.querySelectorAll('img')).toHaveLength(0);
});
