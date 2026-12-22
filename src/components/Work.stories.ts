import type { ImagesFrame, ProjectImage, WorkProject } from '../content/directus';
import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import Work from './Work.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const projectImageFixtures: Record<number, { imagesFrame: ImagesFrame; images: ProjectImage[] }> = {
  9: {
    imagesFrame: 'desktop',
    images: [
      { id: '9c05cdbc-06f6-4c62-aefd-e48b7ca47e1e', width: 4096, height: 2304 },
      { id: 'fe2c6ffa-5eb0-4b4a-8d9e-e55703868d2b', width: 4096, height: 2304 },
      { id: '57e254c6-0578-406b-bfe2-20a71f94426f', width: 4096, height: 2304 },
    ],
  },
  8: {
    imagesFrame: 'desktop',
    images: [
      { id: 'c098c094-0663-4c84-b72a-bd7dc8de2e53', width: 3520, height: 2200 },
      { id: 'b1d34539-9161-4e7b-9e76-608f34e46366', width: 3520, height: 2200 },
    ],
  },
  7: {
    imagesFrame: 'desktop',
    images: [
      { id: 'd80145ed-87a7-4755-a21a-05d7434cb41c', width: 4096, height: 2304 },
      { id: '35c0d0b5-587b-4c76-b465-55103a9a1adf', width: 4096, height: 2304 },
      { id: 'de64fa26-cfa8-42a6-817d-9871680e655e', width: 4096, height: 2304 },
    ],
  },
  3: {
    imagesFrame: 'mobile',
    images: [
      { id: '12d5cff3-30df-4632-8680-360a0a8ec38f', width: 1081, height: 2400 },
      { id: '9d544690-1c0f-46f6-b57d-24e3e560707c', width: 1081, height: 2400 },
    ],
  },
  5: {
    imagesFrame: 'desktop',
    images: [
      { id: '5413f93a-7ade-41ea-8a79-a6ed41b4b3b5', width: 2560, height: 1600 },
      { id: '75184b2d-37c7-4fe2-b431-46d3c8203799', width: 2560, height: 1600 },
      { id: '590d2d9c-ac73-4fdb-845a-323eb36577a8', width: 2560, height: 1600 },
    ],
  },
  4: {
    imagesFrame: 'desktop',
    images: [
      { id: 'db94f71e-764f-4362-b326-7b791b0c6c59', width: 2560, height: 1600 },
      { id: '39dffa28-461f-496b-9d76-c9b7a2271fb4', width: 2560, height: 1600 },
      { id: 'd6578068-ab4d-4b02-8035-2cb0aea89f0f', width: 2560, height: 1600 },
    ],
  },
  6: {
    imagesFrame: 'desktop',
    images: [
      { id: '088840d7-8f80-4884-88b2-bc90710a40d9', width: 2560, height: 1600 },
      { id: '25f49e5e-bcdd-4b7c-aedd-0090d1a9fc87', width: 2560, height: 1600 },
    ],
  },
};

function buildProjects(lang: Lang): WorkProject[] {
  return content[lang].projects.map((project) => {
    const fixture = projectImageFixtures[project.id];
    return {
      ...project,
      images: fixture?.images ?? [],
      imagesFrame: fixture?.imagesFrame ?? 'desktop',
    };
  });
}

function fallbackProject(lang: Lang, id: number): WorkProject {
  const project = content[lang].projects.find((entry) => entry.id === id);
  if (!project) {
    throw new Error(`Missing project fixture ${id} for ${lang}`);
  }
  return { ...project, images: [], imagesFrame: 'desktop' };
}

const enProjects = buildProjects('en');
const ptProjects = buildProjects('pt');
const fallbackProjects: WorkProject[] = [fallbackProject('en', 9), fallbackProject('en', 7)];
const singleImageProjects: WorkProject[] = [
  {
    ...content.en.projects[0]!,
    images: [{ id: '9c05cdbc-06f6-4c62-aefd-e48b7ca47e1e', width: 4096, height: 2304 }],
    imagesFrame: 'desktop',
  },
];

const scriptWaits = new WeakMap<HTMLScriptElement, Promise<void>>();
let scriptObserver: MutationObserver | undefined;

function matchesComponentScript(script: HTMLScriptElement): boolean {
  return script.type === 'module' && script.src.includes('Work.astro');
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
      () => reject(new Error('Work component script failed to load')),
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
  title: 'Components/Work',
  component: Work,
  args: { lang: 'en' as Lang, projects: enProjects },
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
  args: { lang: 'en' as Lang, projects: enProjects },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang, projects: ptProjects },
};

export const Fallback = {
  args: { lang: 'en' as Lang, projects: fallbackProjects },
};

function workParts() {
  const data = content.en;
  const section = screen.getByRole('region', { name: data.work.title });
  const heading = screen.getByRole('heading', { level: 2, name: data.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  const categories = Array.from(section.querySelectorAll<HTMLElement>('.work-category'));
  if (rows.length !== data.projects.length || categories.length !== rows.length) {
    throw new Error('Work is missing its project rows or categories');
  }
  return { data, section, heading, rows, categories };
}

function expectWorkRows(viewport: 'mobile' | 'tablet' | 'desktop') {
  expectNoHorizontalOverflow();
  const { data, section, heading, rows, categories } = workParts();
  const columnCount = viewport === 'mobile' ? 4 : 5;

  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expect(categories.map((category) => category.textContent)).toEqual(
    data.projects.map((project) => project.category),
  );

  rows.forEach((row, i) => {
    expectVisibleInViewport(row);
    expectGridColumns(row, columnCount);
    if (i > 0) {
      expect(
        row.getBoundingClientRect().top,
        `${viewport} work row ${i + 1} stacks below row ${i}`,
      ).toBeGreaterThanOrEqual(rows[i - 1]!.getBoundingClientRect().bottom - 1);
    }
  });

  return { data, section, heading, rows, categories };
}

export const RowFocus = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    const { rows } = workParts();
    const data = content.en;
    const buttons = rows.filter((row) => row.matches('button.work-row--button'));
    expect(buttons, 'all work rows with images are buttons').toHaveLength(data.projects.length);
    const firstButton = buttons[0];
    if (!firstButton) {
      throw new Error('Work is missing its gallery row buttons');
    }
    expect(firstButton).toHaveAttribute('type', 'button');
    expect(firstButton).toHaveAttribute('aria-haspopup', 'dialog');
    expect(firstButton).toHaveAttribute('aria-controls', `project-gallery-${data.projects[0]!.id}`);
    expect(firstButton.textContent, 'first row is the ERP Climatizar project').toContain(
      data.projects[0]!.title,
    );

    await userEvent.tab();

    expect(document.activeElement, 'first tab focuses the first work row button').toBe(firstButton);
    expect(firstButton.matches(':focus-visible'), 'focused work row matches :focus-visible').toBe(
      true,
    );
    const style = getComputedStyle(firstButton);
    expect(style.outlineStyle, 'focused work row outline style').not.toBe('none');
    expect(parseFloat(style.outlineWidth), 'focused work row outline width').toBeGreaterThan(0);
    expect(style.backgroundColor, 'focused work row accent background').toBe('rgb(31, 68, 54)');
    expect(style.color, 'focused work row accent ink').toBe('rgb(247, 245, 238)');

    await userEvent.tab();
    expect(document.activeElement, 'second tab moves to the next work row button').toBe(buttons[1]);

    expectNoHorizontalOverflow();
  },
};

export const Gallery = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const data = content.en;
    const t = data.work;
    const project = enProjects[0]!;
    const section = screen.getByRole('region', { name: t.title });
    const trigger = section.querySelector<HTMLButtonElement>(
      `[data-project-gallery-trigger="${project.id}"]`,
    );
    const dialog = section.querySelector<HTMLDialogElement>(`#project-gallery-${project.id}`);
    if (!trigger || !dialog) {
      throw new Error('Work is missing the first gallery trigger or dialog');
    }

    expect(dialog.open, 'gallery dialog starts closed').toBe(false);

    await userEvent.click(trigger);
    expect(dialog.open, 'trigger opens the gallery dialog').toBe(true);
    expect(document.documentElement).toHaveClass('gallery-open');

    const close = dialog.querySelector<HTMLButtonElement>('.gallery-close');
    const prev = dialog.querySelector<HTMLButtonElement>('.gallery-prev');
    const next = dialog.querySelector<HTMLButtonElement>('.gallery-next');
    const image = dialog.querySelector<HTMLImageElement>('.gallery-image');
    const counter = dialog.querySelector<HTMLElement>('.gallery-counter');
    const thumbs = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-gallery-thumb]'));
    if (!close || !prev || !next || !image || !counter) {
      throw new Error('Gallery dialog is missing its controls');
    }
    expect(document.activeElement, 'close button receives focus').toBe(close);

    const [firstImage, secondImage] = project.images;
    expect(project.images.length).toBeGreaterThan(1);
    expect(thumbs).toHaveLength(project.images.length);
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);
    expect(image.getAttribute('src')).toContain(`/assets/${encodeURIComponent(firstImage!.id)}?`);
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[1]).not.toHaveAttribute('aria-current');

    await userEvent.click(next);
    expect(counter.textContent).toBe(`2 / ${project.images.length}`);
    expect(image.getAttribute('src')).toContain(`/assets/${encodeURIComponent(secondImage!.id)}?`);
    expect(image.getAttribute('width')).toBe(String(secondImage!.width));
    expect(image.getAttribute('height')).toBe(String(secondImage!.height));
    expect(image.getAttribute('alt')).toBe(`${t.gallery.screenshotAlt} ${project.title}`);
    expect(thumbs[0]).not.toHaveAttribute('aria-current');
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(prev);
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);

    await userEvent.keyboard('{ArrowRight}');
    expect(counter.textContent).toBe(`2 / ${project.images.length}`);

    await userEvent.keyboard('{ArrowLeft}');
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);

    await userEvent.click(thumbs[2]!);
    expect(counter.textContent).toBe(`3 / ${project.images.length}`);
    expect(image.getAttribute('src')).toContain(
      `/assets/${encodeURIComponent(project.images[2]!.id)}?`,
    );

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open, 'close button closes the gallery dialog').toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement, 'focus returns to the trigger').toBe(trigger);
    });

    await userEvent.click(trigger);
    expect(dialog.open, 'trigger reopens the gallery dialog').toBe(true);
    expect(counter.textContent, 'reopening resets the gallery to the first image').toBe(
      `1 / ${project.images.length}`,
    );

    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await waitFor(() => {
      expect(dialog.open, 'clicking the dialog backdrop closes the gallery').toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement, 'focus returns to the trigger after backdrop close').toBe(
        trigger,
      );
    });

    expectNoHorizontalOverflow();
  },
};

export const SingleImage = {
  args: { lang: 'en' as Lang, projects: singleImageProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = singleImageProjects[0]!;
    const section = screen.getByRole('region', { name: content.en.work.title });
    const trigger = section.querySelector<HTMLButtonElement>(
      `[data-project-gallery-trigger="${project.id}"]`,
    );
    const dialog = section.querySelector<HTMLDialogElement>(`#project-gallery-${project.id}`);
    if (!trigger || !dialog) {
      throw new Error('Work is missing the single-image gallery trigger or dialog');
    }

    const counter = dialog.querySelector<HTMLElement>('.gallery-counter');
    const image = dialog.querySelector<HTMLImageElement>('.gallery-image');
    const close = dialog.querySelector<HTMLButtonElement>('.gallery-close');
    if (!counter || !image || !close) {
      throw new Error('Single-image gallery is missing its image, counter or close button');
    }
    expect(dialog.querySelector('.gallery-nav'), 'single image has no nav buttons').toBeNull();
    expect(dialog.querySelector('.gallery-thumbs'), 'single image has no thumbnails').toBeNull();
    expect(counter.textContent).toBe('1 / 1');

    await userEvent.click(trigger);
    expect(dialog.open, 'single-image gallery opens').toBe(true);
    const srcBefore = image.getAttribute('src');

    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowLeft}');
    expect(counter.textContent, 'arrow keys keep the single image in place').toBe('1 / 1');
    expect(image.getAttribute('src'), 'single image src is unchanged').toBe(srcBefore);

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
    });
  },
};

export const GalleryMobile = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('mobile');
    const project = enProjects[0]!;
    const section = screen.getByRole('region', { name: content.en.work.title });
    const trigger = section.querySelector<HTMLButtonElement>(
      `[data-project-gallery-trigger="${project.id}"]`,
    );
    const dialog = section.querySelector<HTMLDialogElement>(`#project-gallery-${project.id}`);
    if (!trigger || !dialog) {
      throw new Error('Work is missing the mobile gallery trigger or dialog');
    }

    await userEvent.click(trigger);
    expect(dialog.open, 'trigger opens the gallery dialog on mobile').toBe(true);
    await settleLayout();

    expectVisibleInViewport(dialog);
    const controls = dialog.querySelectorAll<HTMLElement>(
      '.gallery-close, .gallery-prev, .gallery-next, .gallery-image, .gallery-counter',
    );
    expect(controls.length, 'mobile gallery renders its controls').toBe(5);
    for (const control of controls) {
      expectVisibleInViewport(control);
    }
    expectNoHorizontalOverflow();

    const close = dialog.querySelector<HTMLButtonElement>('.gallery-close');
    await userEvent.click(close!);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
    });
  },
};

export const Mobile = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { categories } = expectWorkRows('mobile');

    for (const category of categories) {
      expect(getComputedStyle(category).display, 'work category hidden below 760px').toBe('none');
      expect(category.getClientRects().length, 'hidden work category has no layout boxes').toBe(0);
    }

    expectNoHorizontalOverflow();
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    const { categories } = expectWorkRows('tablet');

    for (const category of categories) {
      expect(getComputedStyle(category).display, 'work category shown at tablet width').not.toBe(
        'none',
      );
      expectVisibleInViewport(category);
    }

    expectNoHorizontalOverflow();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { rows, categories } = expectWorkRows('desktop');

    for (const category of categories) {
      expectVisibleInViewport(category);
    }

    const featured = rows[0]!;
    expect(featured.classList.contains('featured'), 'first work row is featured').toBe(true);
    expect(
      getComputedStyle(featured).backgroundColor,
      'featured work row uses the dark accent token',
    ).toBe('rgb(143, 192, 169)');
    expect(
      getComputedStyle(featured).color,
      'featured work row uses the dark accent ink token',
    ).toBe('rgb(18, 32, 27)');
    expect(getComputedStyle(categories[1]!).color, 'work categories use the dark muted token').toBe(
      'rgb(147, 160, 155)',
    );

    expectNoHorizontalOverflow();
  },
};
