import { screen, within } from '@testing-library/dom';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { directusAssetUrl, type ImagesFrame, type WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './HeroWorkPreview.stories';
import {
  heroEmptyCategoryProjects,
  heroMobileMainProjects,
  heroNoImageProjects,
  heroPtProjects,
  heroSingleImageProjects,
  heroTwoImageProjects,
  heroWorkProjects,
} from './hero-fixtures';

const { English, Portuguese, NoImages, EmptyCategory, MobileMain, SingleImage, TwoImages } =
  composeStories(stories);

const MAIN_WIDTHS: Record<ImagesFrame, number> = {
  desktop: 1280,
  mobile: 720,
};
const THUMB_WIDTH = 720;

const MAIN_SIZES: Record<ImagesFrame, string> = {
  desktop: '(min-width: 960px) 520px, 100vw',
  mobile: '(min-width: 960px) 300px, min(60vw, 300px)',
};
const THUMB_SIZES = '(min-width: 960px) 240px, (min-width: 600px) 340px, 46vw';

const componentSource = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), 'HeroWorkPreview.astro'),
  'utf8',
);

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
  expect(mainImg).toHaveAttribute('sizes', MAIN_SIZES[mainProject.imagesFrame]);
  expect(mainImg!.classList.contains('hero-work-main-image--mobile')).toBe(
    mainProject.imagesFrame === 'mobile',
  );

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
    expect(img).toHaveAttribute('sizes', THUMB_SIZES);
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
  expect(content.en.hero.workPreview).toEqual({
    label: 'Recent work',
    status: 'Available for new projects',
  });
  expect(content.pt.hero.workPreview).toEqual({
    label: 'Trabalhos recentes',
    status: 'Disponível para novos projetos',
  });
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

test('Hero work preview MobileMain uses the mobile modifier and 300px-column sizes', async () => {
  await renderStory(MobileMain);
  const t = content.en;
  const aside = screen.getByRole('complementary', { name: t.hero.workPreview.label });
  const mainProject = selectedProjects(heroMobileMainProjects)[0]!;
  expect(mainProject.id).toBe(3);
  expect(mainProject.imagesFrame).toBe('mobile');
  const mainImage = mainProject.images[0]!;
  expect(mainImage.id).toBe('12d5cff3-30df-4632-8680-360a0a8ec38f');

  const mainImg = aside.querySelector<HTMLImageElement>('img.hero-work-main-image');
  expect(mainImg).not.toBeNull();
  expect(mainImg).toHaveClass('hero-work-main-image--mobile');
  expect(mainImg).toHaveAttribute(
    'src',
    directusAssetUrl(mainImage.id, { width: MAIN_WIDTHS.mobile }),
  );
  expect(mainImg).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${mainProject.title}`);
  expect(mainImg).toHaveAttribute('width', String(MAIN_WIDTHS.mobile));
  expect(mainImg).toHaveAttribute('height', String(scaledHeight(mainImage, MAIN_WIDTHS.mobile)));
  expect(mainImg).toHaveAttribute('sizes', MAIN_SIZES.mobile);
  expect(mainImg).toHaveAttribute('loading', 'eager');
  expect(mainImg).toHaveAttribute('fetchpriority', 'high');
});

test('Hero work preview SingleImage renders only the main figure', async () => {
  await renderStory(SingleImage);
  const aside = screen.getByRole('complementary', {
    name: content.en.hero.workPreview.label,
  });
  const mainProject = selectedProjects(heroSingleImageProjects)[0]!;
  expect(aside.querySelector('.hero-work-thumbs')).toBeNull();
  expect(aside.querySelectorAll('.hero-work-thumb')).toHaveLength(0);
  expect(aside.querySelectorAll('.hero-work-main')).toHaveLength(1);
  expect(aside.querySelectorAll('img')).toHaveLength(1);

  const mainImg = aside.querySelector<HTMLImageElement>('.hero-work-main-image');
  expect(mainImg).not.toBeNull();
  expect(mainImg).not.toHaveClass('hero-work-main-image--mobile');
  expect(mainImg).toHaveAttribute('sizes', MAIN_SIZES.desktop);
  expect(mainImg).toHaveAttribute(
    'src',
    directusAssetUrl(mainProject.images[0]!.id, { width: MAIN_WIDTHS.desktop }),
  );
});

test('Hero work preview TwoImages renders the main figure and exactly one thumbnail', async () => {
  await renderStory(TwoImages);
  const aside = screen.getByRole('complementary', {
    name: content.en.hero.workPreview.label,
  });
  const thumbProject = selectedProjects(heroTwoImageProjects)[1]!;
  expect(aside.querySelector('.hero-work-thumbs')).not.toBeNull();
  const thumbFigures = Array.from(aside.querySelectorAll<HTMLElement>('.hero-work-thumb'));
  expect(thumbFigures).toHaveLength(1);

  const img = thumbFigures[0]!.querySelector<HTMLImageElement>('img');
  expect(img).not.toBeNull();
  expect(img).toHaveAttribute(
    'src',
    directusAssetUrl(thumbProject.images[0]!.id, { width: THUMB_WIDTH }),
  );
  expect(img).toHaveAttribute('width', String(THUMB_WIDTH));
  expect(img).toHaveAttribute('height', String(scaledHeight(thumbProject.images[0]!, THUMB_WIDTH)));
  expect(img).toHaveAttribute('sizes', THUMB_SIZES);
  expect(thumbFigures[0]!.querySelector('.hero-work-thumb-caption')).toHaveTextContent(
    thumbProject.title,
  );
});

test('Hero work preview configures responsive candidates that cover desktop and DPR2', () => {
  expect(componentSource).toMatch(
    /desktop:\s*\{\s*width:\s*1280,\s*widths:\s*\[\s*480,\s*720,\s*960,\s*1280\s*\]/,
  );
  expect(componentSource).toMatch(
    /mobile:\s*\{\s*width:\s*720,\s*widths:\s*\[\s*360,\s*540,\s*720\s*\]/,
  );
  expect(componentSource).toMatch(/widths:\s*\[\s*240,\s*360,\s*480,\s*720\s*\]/);
  expect(componentSource).toMatch(/sizes:\s*['"]\(min-width: 960px\) 520px, 100vw['"]/);
  expect(componentSource).toMatch(
    /sizes:\s*['"]\(min-width: 960px\) 300px, min\(60vw, 300px\)['"]/,
  );
  expect(componentSource).toMatch(
    /sizes:\s*['"]\(min-width: 960px\) 240px, \(min-width: 600px\) 340px, 46vw['"]/,
  );
});
