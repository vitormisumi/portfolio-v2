import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { DIRECTUS_URL, type WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './Work.stories';

const { English, Portuguese, Fallback, NoCategory, Empty } = composeStories(stories);

const enProjects = stories.English.args.projects;
const ptProjects = stories.Portuguese.args.projects;
const fallbackProjects = stories.Fallback.args.projects;
const noCategoryProjects = stories.NoCategory.args.projects;

function expectAssetSrc(src: string, fileId: string, width: number) {
  expect(src.startsWith(`${DIRECTUS_URL}/assets/${encodeURIComponent(fileId)}?`)).toBe(true);
  const url = new URL(src);
  expect(url.searchParams.get('width')).toBe(String(width));
  expect(url.searchParams.get('format')).toBe('auto');
}

function expectedRange(projects: WorkProject[]): string | null {
  const years = projects
    .map((project) => project.year.trim())
    .filter((year) => /^\d+$/.test(year))
    .map((year) => Number.parseInt(year, 10));
  if (years.length === 0) return null;
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min} — ${max}`;
}

function assertWork(lang: Lang, otherLang: Lang, projects: typeof enProjects) {
  const t = content[lang];
  const other = content[otherLang];
  const g = t.work.gallery;

  const section = screen.getByRole('region', { name: t.work.title });
  expect(section).toHaveAttribute('id', 'work');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.work.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.work.label)).toBeInTheDocument();
  const range = expectedRange(projects);
  const rangeEl = section.querySelector<HTMLElement>('.section-range');
  if (range === null) {
    expect(rangeEl).toBeNull();
  } else {
    expect(rangeEl).not.toBeNull();
    expect(rangeEl).toHaveTextContent(range);
    expect(within(section).getByText(range)).toBe(rangeEl);
  }
  expect(within(section).getByText(t.work.intro)).toBeInTheDocument();

  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  expect(rows).toHaveLength(projects.length);

  const galleryProjects = projects.filter((project) => project.images.length > 0);
  const dialogs = Array.from(section.querySelectorAll<HTMLDialogElement>('dialog.project-gallery'));
  expect(dialogs).toHaveLength(galleryProjects.length);

  projects.forEach((project, i) => {
    const row = rows[i]!;
    const index = String(i + 1).padStart(2, '0');

    expect(row.tagName).toBe('BUTTON');
    expect(row).toHaveClass('work-row', 'work-row--button');
    expect(row).toHaveAttribute('type', 'button');
    expect(row).not.toHaveAttribute('name');
    expect(row).toHaveAttribute('aria-haspopup', 'dialog');
    expect(row).toHaveAttribute('aria-controls', `project-gallery-${project.id}`);
    expect(row).toHaveAttribute('data-project-gallery-trigger', String(project.id));
    expect(row.querySelectorAll('a, [href]')).toHaveLength(0);

    expect(row).toHaveTextContent(index);
    expect(row).toHaveTextContent(project.title);
    expect(row).toHaveTextContent(project.description);
    const category = row.querySelector('.work-category');
    if (project.category) {
      expect(category).not.toBeNull();
      expect(category).toHaveTextContent(project.category);
    } else {
      expect(category).toBeNull();
    }
    expect(row).toHaveTextContent(project.year);

    const indexEl = row.querySelector('.work-index');
    expect(indexEl).toHaveTextContent(index);
    expect(indexEl).toHaveAttribute('aria-hidden', 'true');

    const arrow = row.querySelector('.work-arrow');
    expect(arrow).toHaveTextContent('▸');
    expect(arrow).toHaveAttribute('aria-hidden', 'true');

    if (i === 0) {
      expect(row).toHaveClass('featured');
    } else {
      expect(row).not.toHaveClass('featured');
    }
  });

  galleryProjects.forEach((project, dialogIndex) => {
    const dialog = dialogs[dialogIndex]!;
    const index = String(projects.indexOf(project) + 1).padStart(2, '0');
    const frameWidth = project.imagesFrame === 'mobile' ? 720 : 1600;
    const first = project.images[0]!;

    expect(dialog).toHaveAttribute('id', `project-gallery-${project.id}`);
    expect(dialog).toHaveAttribute('aria-labelledby', `project-gallery-title-${project.id}`);
    expect(dialog).toHaveAttribute('data-project-gallery');
    expect(dialog).toHaveAttribute('data-title', project.title);
    expect(dialog).toHaveAttribute('data-alt-prefix', g.screenshotAlt);
    expect(dialog).toHaveAttribute('data-image-label', g.imageLabel);

    const kicker = dialog.querySelector('.gallery-kicker');
    expect(kicker).toHaveTextContent(`${t.work.label} · ${index}`);

    const title = dialog.querySelector(`#project-gallery-title-${project.id}`);
    expect(title).not.toBeNull();
    expect(title!.tagName).toBe('H3');
    expect(title).toHaveTextContent(project.title);

    const visit = dialog.querySelector('a.gallery-visit');
    if (project.link) {
      expect(visit).not.toBeNull();
      expect(visit).toHaveAttribute('href', project.link);
      expect(visit).toHaveAttribute('target', '_blank');
      expect(visit).toHaveAttribute('rel', 'noopener');
      expect(visit).toHaveTextContent(g.visit);
    } else {
      expect(visit).toBeNull();
    }

    const close = dialog.querySelector('button.gallery-close');
    expect(close).not.toBeNull();
    expect(close).toHaveAttribute('type', 'button');
    expect(close).toHaveAttribute('aria-label', g.close);

    const prev = dialog.querySelector('button.gallery-prev');
    const next = dialog.querySelector('button.gallery-next');
    if (project.images.length > 1) {
      expect(prev).not.toBeNull();
      expect(prev).toHaveAttribute('type', 'button');
      expect(prev).toHaveAttribute('aria-label', g.previous);
      expect(prev).toHaveTextContent('←');
      expect(next).not.toBeNull();
      expect(next).toHaveAttribute('type', 'button');
      expect(next).toHaveAttribute('aria-label', g.next);
      expect(next).toHaveTextContent('→');
    } else {
      expect(prev).toBeNull();
      expect(next).toBeNull();
    }

    const image = dialog.querySelector<HTMLImageElement>('img.gallery-image');
    expect(image).not.toBeNull();
    expectAssetSrc(image!.getAttribute('src') ?? '', first.id, frameWidth);
    expect(image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
    expect(image).toHaveAttribute('width', String(first.width));
    expect(image).toHaveAttribute('height', String(first.height));
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('decoding', 'async');
    expect(image!.classList.contains('gallery-image--mobile')).toBe(
      project.imagesFrame === 'mobile',
    );

    const counter = dialog.querySelector('.gallery-counter');
    expect(counter).not.toBeNull();
    expect(counter).toHaveAttribute('aria-live', 'polite');
    expect(counter).toHaveTextContent(`1 / ${project.images.length}`);

    const thumbGroups = dialog.querySelectorAll('.gallery-thumbs');
    if (project.images.length > 1) {
      expect(thumbGroups).toHaveLength(1);
      const group = thumbGroups[0]!;
      expect(group).toHaveAttribute('role', 'group');
      expect(group).toHaveAttribute('aria-label', g.imagesLabel);

      const thumbs = Array.from(group.querySelectorAll<HTMLButtonElement>('button.gallery-thumb'));
      expect(thumbs).toHaveLength(project.images.length);
      thumbs.forEach((thumb, thumbIndex) => {
        const projectImage = project.images[thumbIndex]!;
        expect(thumb).toHaveAttribute('type', 'button');
        expect(thumb).toHaveAttribute('aria-label', `${g.imageLabel} ${thumbIndex + 1}`);
        if (thumbIndex === 0) {
          expect(thumb).toHaveAttribute('aria-current', 'true');
        } else {
          expect(thumb).not.toHaveAttribute('aria-current');
        }
        expect(thumb).toHaveAttribute('data-gallery-thumb', String(thumbIndex));
        expectAssetSrc(thumb.getAttribute('data-full-src') ?? '', projectImage.id, frameWidth);
        expect(thumb).toHaveAttribute('data-width', String(projectImage.width));
        expect(thumb).toHaveAttribute('data-height', String(projectImage.height));

        const thumbImage = thumb.querySelector('img');
        expect(thumbImage).not.toBeNull();
        expectAssetSrc(thumbImage!.getAttribute('src') ?? '', projectImage.id, 240);
        expect(thumbImage).toHaveAttribute('alt', '');
        expect(thumbImage).toHaveAttribute('loading', 'lazy');
        expect(thumbImage).toHaveAttribute('decoding', 'async');
      });
    } else {
      expect(thumbGroups).toHaveLength(0);
    }
  });

  expect(screen.queryByRole('region', { name: other.work.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.intro)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.label)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.gallery.close)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.gallery.visit)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.gallery.imagesLabel)).not.toBeInTheDocument();
  for (const label of [
    other.work.gallery.close,
    other.work.gallery.previous,
    other.work.gallery.next,
    other.work.gallery.imagesLabel,
  ]) {
    expect(section.querySelector(`[aria-label="${label}"]`)).toBeNull();
  }
}

test('Gallery copy is localized in English and Portuguese', () => {
  expect(content.en.work.gallery).toEqual({
    close: 'Close project slideshow',
    previous: 'Previous image',
    next: 'Next image',
    visit: 'Visit website',
    imageLabel: 'Image',
    screenshotAlt: 'Screenshot of',
    imagesLabel: 'Project images',
  });
  expect(content.pt.work.gallery).toEqual({
    close: 'Fechar apresentação do projeto',
    previous: 'Imagem anterior',
    next: 'Próxima imagem',
    visit: 'Visitar site',
    imageLabel: 'Imagem',
    screenshotAlt: 'Captura de tela de',
    imagesLabel: 'Imagens do projeto',
  });
});

test('Work English renders gallery buttons, dialogs and metadata', async () => {
  expect(expectedRange(enProjects)).toBe('2022 — 2026');
  await renderStory(English);
  assertWork('en', 'pt', enProjects);
});

test('Work Portuguese renders localized gallery buttons, dialogs and metadata', async () => {
  await renderStory(Portuguese);
  assertWork('pt', 'en', ptProjects);
});

test('Work Fallback keeps link and static row markup without dialogs', async () => {
  await renderStory(Fallback);

  const t = content.en;
  const section = screen.getByRole('region', { name: t.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  expect(rows).toHaveLength(fallbackProjects.length);
  expect(section.querySelectorAll('dialog')).toHaveLength(0);

  expect(fallbackProjects.some((project) => !project.link && project.images.length === 0)).toBe(
    true,
  );
  expect(fallbackProjects.some((project) => project.link && project.images.length === 0)).toBe(
    true,
  );

  fallbackProjects.forEach((project, i) => {
    const row = rows[i]!;
    expect(row).toHaveTextContent(project.title);
    expect(row).not.toHaveAttribute('aria-haspopup');
    expect(row).not.toHaveAttribute('aria-controls');
    expect(row).not.toHaveAttribute('data-project-gallery-trigger');

    const arrow = row.querySelector('.work-arrow');
    expect(arrow).toHaveTextContent('↗');
    expect(arrow).toHaveAttribute('aria-hidden', 'true');

    if (project.link) {
      expect(row.tagName).toBe('A');
      expect(row).toHaveClass('work-row', 'work-row--link');
      expect(row).toHaveAttribute('href', project.link);
      expect(row).toHaveAttribute('target', '_blank');
      expect(row).toHaveAttribute('rel', 'noopener');
    } else {
      expect(row.tagName).toBe('ARTICLE');
      expect(row).toHaveClass('work-row', 'work-row--static');
      expect(row.querySelectorAll('a')).toHaveLength(0);
    }

    if (i === 0) {
      expect(row).toHaveClass('featured');
    } else {
      expect(row).not.toHaveClass('featured');
    }
  });

  expect(section.querySelector(`[id="project-gallery-${fallbackProjects[0]!.id}"]`)).toBeNull();
  expect(within(section).queryByText(content.en.work.gallery.close)).not.toBeInTheDocument();
  expect(section.querySelector('.section-range')).toHaveTextContent(
    expectedRange(fallbackProjects) ?? '',
  );
});

test('Work NoCategory omits the category column and derives a single-year range', async () => {
  await renderStory(NoCategory);

  const t = content.en;
  const section = screen.getByRole('region', { name: t.work.title });
  const rangeEl = section.querySelector('.section-range');
  expect(rangeEl).not.toBeNull();
  expect(rangeEl).toHaveTextContent('2026');

  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  expect(rows).toHaveLength(noCategoryProjects.length);

  const categories = Array.from(section.querySelectorAll<HTMLElement>('.work-category'));
  expect(categories.map((category) => category.textContent)).toEqual(
    noCategoryProjects.filter((project) => project.category).map((project) => project.category),
  );
  expect(noCategoryProjects.some((project) => project.category === '')).toBe(true);

  noCategoryProjects.forEach((project, i) => {
    const row = rows[i]!;
    expect(row).toHaveTextContent(project.title);
    expect(row).toHaveTextContent(project.description);
    expect(row).toHaveTextContent(project.year);

    const category = row.querySelector('.work-category');
    if (project.category) {
      expect(category).not.toBeNull();
      expect(category).toHaveTextContent(project.category);
    } else {
      expect(category).toBeNull();
    }
  });
});

test('Work Empty omits rows, categories and the range', async () => {
  await renderStory(Empty);

  const t = content.en;
  const section = screen.getByRole('region', { name: t.work.title });
  expect(section.querySelectorAll('.work-row')).toHaveLength(0);
  expect(section.querySelectorAll('.work-category')).toHaveLength(0);
  expect(section.querySelector('.section-range')).toBeNull();
  expect(section.querySelectorAll('dialog')).toHaveLength(0);
});
