import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { DIRECTUS_URL, directusAssetUrl, type WorkProject } from '../content/directus';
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

const THUMB_WIDTH = 240;

function frameWidthFor(project: WorkProject): number {
  return project.imagesFrame === 'mobile' ? 720 : 1600;
}

function scaledHeight(image: { width: number; height: number }, width: number): number {
  return Math.round((width * image.height) / image.width);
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
  const activeProject = galleryProjects[0];
  const panels = Array.from(section.querySelectorAll<HTMLElement>('[data-project-panel]'));
  expect(panels).toHaveLength(galleryProjects.length);
  expect(section.querySelectorAll('dialog.project-gallery')).toHaveLength(0);

  const dialogs = Array.from(section.querySelectorAll<HTMLDialogElement>('dialog'));
  expect(dialogs).toHaveLength(galleryProjects.length > 0 ? 1 : 0);
  const lightbox = dialogs[0];
  if (galleryProjects.length > 0) {
    expect(lightbox).toHaveClass('work-lightbox');
    expect(lightbox).toHaveAttribute('id', 'work-lightbox');
    expect(lightbox).toHaveAttribute('aria-labelledby', 'work-lightbox-title');
    expect(lightbox).toHaveAttribute('data-work-lightbox');
    expect(lightbox).toHaveAttribute('data-image-label', g.imageLabel);
    expect(lightbox!.open).toBe(false);
    expect(lightbox!.querySelector('h2#work-lightbox-title')).not.toBeNull();
    expect(lightbox!.querySelector('.lightbox-close')).toHaveAttribute('aria-label', g.closeImage);
    expect(lightbox!.querySelector('.lightbox-visit')).toHaveTextContent(g.visit);
    expect(lightbox!.querySelector('.lightbox-prev')).toHaveAttribute('aria-label', g.previous);
    expect(lightbox!.querySelector('.lightbox-next')).toHaveAttribute('aria-label', g.next);
    const lightboxRotate = lightbox!.querySelector('button[data-lightbox-rotate]');
    expect(lightboxRotate).not.toBeNull();
    expect(lightboxRotate).toHaveAttribute('type', 'button');
    expect(lightboxRotate).toHaveClass('gallery-nav', 'lightbox-rotate');
    expect(lightboxRotate).toHaveAttribute('aria-label', g.rotate);
    expect(lightboxRotate).toHaveTextContent('⟳');
    const lightboxThumbs = lightbox!.querySelector('.lightbox-thumbs');
    expect(lightboxThumbs).toHaveAttribute('role', 'group');
    expect(lightboxThumbs).toHaveAttribute('aria-label', g.imagesLabel);
    expect(lightboxThumbs).toHaveAttribute('hidden');
    const lightboxImage = lightbox!.querySelector<HTMLImageElement>('[data-lightbox-image]');
    expect(lightboxImage).not.toBeNull();
    expect(lightboxImage).toHaveAttribute('alt', '');
    if (activeProject) {
      const activeFrameWidth = frameWidthFor(activeProject);
      const activeFirstImage = activeProject.images[0]!;
      expect(lightboxImage).toHaveAttribute(
        'src',
        directusAssetUrl(activeFirstImage.id, { width: activeFrameWidth }),
      );
      expect(lightboxImage).toHaveAttribute('width', String(activeFrameWidth));
      expect(lightboxImage).toHaveAttribute(
        'height',
        String(scaledHeight(activeFirstImage, activeFrameWidth)),
      );
      expect(lightboxImage).toHaveAttribute('loading', 'lazy');
      expect(lightboxImage).toHaveAttribute('decoding', 'async');
    }
    expect(lightbox!.querySelector('[data-lightbox-counter]')).toHaveTextContent('1 / 1');
  }

  projects.forEach((project, i) => {
    const row = rows[i]!;
    const index = String(i + 1).padStart(2, '0');
    const hasImages = project.images.length > 0;
    const active = hasImages && project.id === activeProject?.id;
    const featured = hasImages ? active : i === 0;

    expect(row).toHaveAttribute('data-project-id', String(project.id));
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
    expect(arrow).toHaveAttribute('aria-hidden', 'true');

    if (hasImages) {
      const panelId = `project-gallery-${project.id}`;
      expect(row.tagName).toBe('BUTTON');
      expect(row).toHaveClass('work-row', 'work-row--button');
      expect(row).toHaveAttribute('type', 'button');
      expect(row).not.toHaveAttribute('name');
      expect(row).not.toHaveAttribute('aria-haspopup');
      expect(row).toHaveAttribute('aria-expanded', active ? 'true' : 'false');
      expect(row).toHaveAttribute('aria-controls', panelId);
      expect(row).toHaveAttribute('data-project-select', String(project.id));
      expect(row.querySelectorAll('a, [href]')).toHaveLength(0);
      expect(arrow).toHaveTextContent(active ? '▾' : '▸');
      if (active) {
        expect(row).toHaveClass('featured');
      } else {
        expect(row).not.toHaveClass('featured');
      }

      const panel = row.nextElementSibling as HTMLElement | null;
      expect(panel, `panel follows row ${i + 1}`).not.toBeNull();
      expect(panel!.tagName).toBe('DIV');
      expect(panel).toHaveClass('work-gallery-collapse');
      expect(panel).toHaveAttribute('data-project-panel', String(project.id));
      expect(panel).toHaveAttribute('data-title', project.title);
      expect(panel).toHaveAttribute('data-frame', project.imagesFrame);
      expect(panel).toHaveAttribute('data-alt-prefix', g.screenshotAlt);
      expect(panel).toHaveAttribute('data-kicker', `${t.work.label} · ${index}`);
      if (project.link) {
        expect(panel).toHaveAttribute('data-link', project.link);
      } else {
        expect(panel).not.toHaveAttribute('data-link');
      }
      expect(panel!.classList.contains('is-open')).toBe(Boolean(active));
      expect(panel!.hasAttribute('inert')).toBe(!active);
      expect(panel!.getAttribute('aria-hidden')).toBe(active ? null : 'true');

      const region = panel!.querySelector('.embedded-gallery');
      expect(region).not.toBeNull();
      expect(region).toHaveAttribute('id', panelId);
      expect(document.getElementById(panelId)).toBe(region);
      expect(region).toHaveAttribute('role', 'region');
      expect(region).toHaveAttribute('aria-label', project.title);
      expect(region).not.toHaveAttribute('aria-labelledby');
      if (active) {
        expect(screen.getByRole('region', { name: project.title })).toBe(region);
      }
      expect(panel!.querySelector('.gallery-close')).toBeNull();

      expect(panel!.querySelector('.gallery-head')).toBeNull();
      expect(panel!.querySelector('.gallery-kicker')).toBeNull();
      expect(panel!.querySelector('.gallery-title')).toBeNull();
      expect(panel!.querySelector('h3')).toBeNull();
      expect(panel!.querySelector(`#project-gallery-title-${project.id}`)).toBeNull();
      expect(within(panel!).queryByText(`${t.work.label} · ${index}`)).not.toBeInTheDocument();
      expect(panel!.querySelector('a.gallery-visit')).toBeNull();

      const prev = panel!.querySelector('button.gallery-prev');
      const next = panel!.querySelector('button.gallery-next');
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

      const expand = panel!.querySelector('button.gallery-expand');
      expect(expand).not.toBeNull();
      expect(expand).toHaveAttribute('type', 'button');
      expect(expand).toHaveAttribute('aria-label', `${g.enlargeLabel} ${project.title}`);
      const hint = expand!.querySelector('.gallery-expand-hint');
      expect(hint).not.toBeNull();
      expect(hint).toHaveAttribute('aria-hidden', 'true');
      expect(hint).toHaveTextContent(`${g.enlarge} ⤢`);

      const frameWidth = frameWidthFor(project);
      const first = project.images[0]!;
      const image = panel!.querySelector<HTMLImageElement>('img.gallery-image');
      expect(image).not.toBeNull();
      expect(image).toHaveAttribute('src', directusAssetUrl(first.id, { width: frameWidth }));
      expectAssetSrc(image!.getAttribute('src') ?? '', first.id, frameWidth);
      expect(image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
      expect(image).toHaveAttribute('width', String(frameWidth));
      expect(image).toHaveAttribute('height', String(scaledHeight(first, frameWidth)));
      expect(image!.style.getPropertyValue('--gallery-ratio')).toBe(
        String(frameWidth / scaledHeight(first, frameWidth)),
      );
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(image).toHaveAttribute('decoding', 'async');
      expect(image!.classList.contains('gallery-image--mobile')).toBe(
        project.imagesFrame === 'mobile',
      );

      const counter = panel!.querySelector('.gallery-counter');
      expect(counter).not.toBeNull();
      expect(counter).toHaveAttribute('aria-live', 'polite');
      expect(counter).toHaveTextContent(`1 / ${project.images.length}`);

      const thumbGroups = panel!.querySelectorAll('.gallery-thumbs');
      if (project.images.length > 1) {
        expect(thumbGroups).toHaveLength(1);
        const group = thumbGroups[0]!;
        expect(group).toHaveAttribute('role', 'group');
        expect(group).toHaveAttribute('aria-label', g.imagesLabel);

        const thumbs = Array.from(
          group.querySelectorAll<HTMLButtonElement>('button.gallery-thumb'),
        );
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
          expect(thumb).toHaveAttribute(
            'data-full-src',
            directusAssetUrl(projectImage.id, { width: frameWidth }),
          );
          expectAssetSrc(thumb.getAttribute('data-full-src') ?? '', projectImage.id, frameWidth);
          expect(thumb).toHaveAttribute('data-width', String(frameWidth));
          expect(thumb).toHaveAttribute(
            'data-height',
            String(scaledHeight(projectImage, frameWidth)),
          );

          const thumbImage = thumb.querySelector('img');
          expect(thumbImage).not.toBeNull();
          expectAssetSrc(thumbImage!.getAttribute('src') ?? '', projectImage.id, THUMB_WIDTH);
          expect(thumbImage).toHaveAttribute('width', String(THUMB_WIDTH));
          expect(thumbImage).toHaveAttribute(
            'height',
            String(scaledHeight(projectImage, THUMB_WIDTH)),
          );
          expect(thumbImage).toHaveAttribute('alt', '');
          expect(thumbImage).toHaveAttribute('loading', 'lazy');
          expect(thumbImage).toHaveAttribute('decoding', 'async');
        });
      } else {
        expect(thumbGroups).toHaveLength(0);
      }
    } else {
      const className = `work-row ${project.link ? 'work-row--link' : 'work-row--static'}`;
      expect(row).not.toHaveAttribute('aria-expanded');
      expect(row).not.toHaveAttribute('aria-controls');
      expect(row).not.toHaveAttribute('data-project-select');
      expect(arrow).toHaveTextContent('↗');
      if (featured) {
        expect(row).toHaveClass('featured');
      } else {
        expect(row).not.toHaveClass('featured');
      }
      if (project.link) {
        expect(row.tagName).toBe('A');
        expect(row).toHaveClass(className);
        expect(row).toHaveAttribute('href', project.link);
        expect(row).toHaveAttribute('target', '_blank');
        expect(row).toHaveAttribute('rel', 'noopener');
      } else {
        expect(row.tagName).toBe('ARTICLE');
        expect(row).toHaveClass(className);
        expect(row.querySelectorAll('a')).toHaveLength(0);
      }
    }
  });

  expect(screen.queryByRole('region', { name: other.work.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.intro)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.work.label)).not.toBeInTheDocument();
  for (const text of [
    other.work.gallery.closeImage,
    other.work.gallery.rotate,
    other.work.gallery.visit,
    other.work.gallery.imagesLabel,
    other.work.gallery.enlarge,
    other.work.gallery.enlargeLabel,
  ]) {
    expect(within(section).queryByText(text)).not.toBeInTheDocument();
  }
  for (const label of [
    other.work.gallery.closeImage,
    other.work.gallery.rotate,
    other.work.gallery.previous,
    other.work.gallery.next,
    other.work.gallery.imagesLabel,
    other.work.gallery.enlargeLabel,
  ]) {
    expect(section.querySelector(`[aria-label="${label}"]`)).toBeNull();
    expect(section.querySelector(`[aria-label="${label} "]`)).toBeNull();
  }
  for (const image of Array.from(section.querySelectorAll<HTMLImageElement>('img[alt]'))) {
    expect(image.getAttribute('alt')).not.toContain(other.work.gallery.screenshotAlt);
  }
  expect(
    Array.from(section.querySelectorAll('[aria-label]')).some((element) =>
      element.getAttribute('aria-label')?.startsWith(`${other.work.gallery.enlargeLabel} `),
    ),
  ).toBe(false);
}

test('Gallery copy is localized in English and Portuguese', () => {
  expect(content.en.work.gallery).toEqual({
    previous: 'Previous image',
    next: 'Next image',
    visit: 'Visit website',
    imageLabel: 'Image',
    screenshotAlt: 'Screenshot of',
    imagesLabel: 'Project images',
    enlarge: 'Enlarge',
    enlargeLabel: 'Enlarge screenshot of',
    closeImage: 'Close enlarged image',
    rotate: 'Rotate image',
  });
  expect(content.pt.work.gallery).toEqual({
    previous: 'Imagem anterior',
    next: 'Próxima imagem',
    visit: 'Visitar site',
    imageLabel: 'Imagem',
    screenshotAlt: 'Captura de tela de',
    imagesLabel: 'Imagens do projeto',
    enlarge: 'Ampliar',
    enlargeLabel: 'Ampliar captura de',
    closeImage: 'Fechar imagem ampliada',
    rotate: 'Girar imagem',
  });
  expect('close' in content.en.work.gallery).toBe(false);
  expect('close' in content.pt.work.gallery).toBe(false);
});

test('Work English renders inline galleries, selector rows, a lightbox and metadata', async () => {
  expect(expectedRange(enProjects)).toBe('2022 — 2026');
  await renderStory(English);
  assertWork('en', 'pt', enProjects);
});

test('Work Portuguese renders localized inline galleries, selector rows, a lightbox and metadata', async () => {
  await renderStory(Portuguese);
  assertWork('pt', 'en', ptProjects);
});

test('Work Fallback keeps link and static row markup without galleries or lightbox', async () => {
  await renderStory(Fallback);

  const t = content.en;
  const section = screen.getByRole('region', { name: t.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  expect(rows).toHaveLength(fallbackProjects.length);
  expect(section.querySelectorAll('[data-project-panel]')).toHaveLength(0);
  expect(section.querySelectorAll('dialog')).toHaveLength(0);
  expect(section.querySelector('[data-work-lightbox]')).toBeNull();
  expect(section.querySelector('.embedded-gallery')).toBeNull();
  expect(section.querySelector('[id^="project-gallery-"]')).toBeNull();

  expect(fallbackProjects.some((project) => !project.link && project.images.length === 0)).toBe(
    true,
  );
  expect(fallbackProjects.some((project) => project.link && project.images.length === 0)).toBe(
    true,
  );

  fallbackProjects.forEach((project, i) => {
    const row = rows[i]!;
    expect(row).toHaveAttribute('data-project-id', String(project.id));
    expect(row).toHaveTextContent(project.title);
    expect(row).not.toHaveAttribute('aria-expanded');
    expect(row).not.toHaveAttribute('aria-controls');
    expect(row).not.toHaveAttribute('aria-haspopup');
    expect(row).not.toHaveAttribute('data-project-select');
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
  expect(within(section).queryByText(content.en.work.gallery.closeImage)).not.toBeInTheDocument();
  expect(within(section).queryByRole('button')).not.toBeInTheDocument();
  expect(within(section).queryByRole('dialog')).not.toBeInTheDocument();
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
