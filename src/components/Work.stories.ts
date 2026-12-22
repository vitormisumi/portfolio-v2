import {
  directusAssetUrl,
  type ImagesFrame,
  type ProjectImage,
  type WorkProject,
} from '../content/directus';
import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import Work from './Work.astro';
import {
  darkGlobals,
  desktopGlobals,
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

type ProjectFixture = Omit<WorkProject, 'images' | 'imagesFrame'>;

function withImages(project: ProjectFixture): WorkProject {
  const fixture = projectImageFixtures[project.id];
  return {
    ...project,
    images: fixture?.images ?? [],
    imagesFrame: fixture?.imagesFrame ?? 'desktop',
  };
}

const enProjectFixtures: ProjectFixture[] = [
  {
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Management system for the engineering company Climatizar Engenharia Térmica e Automação.',
    category: 'Web app · ERP',
    period: 'Feb — Jul 2026',
    year: '2026',
  },
  {
    id: 8,
    title: 'Planenrac ERP',
    description: 'Internal management system covering projects, proposals, contacts and finances.',
    category: 'Web app · ERP',
    period: 'Nov 2024 — Aug 2025',
    year: '2025',
  },
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Online jewelry and semi-jewelry store aimed at the Italian public.',
    category: 'E-commerce',
    period: 'Oct 2024 — Apr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'App for the Alexandre Martins studio to register training sessions, health forms and physical tests of athletes.',
    category: 'Mobile app',
    period: 'Mar — Jul 2024',
    year: '2024',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Time management app using the Flowtime technique.',
    category: 'Web app',
    period: 'Jul 2023 — Feb 2024',
    year: '2024',
  },
  {
    id: 4,
    title: 'Planenrac Website',
    description: 'Website for Planenrac Engenharia Térmica.',
    category: 'Website',
    period: 'May — Jul 2023',
    year: '2023',
    link: 'https://www.planenrac.com.br',
  },
  {
    id: 6,
    title: 'Dashboard',
    description: 'Dashboard for the online course The Final Third in Football.',
    category: 'Data dashboard',
    period: 'Jul — Aug 2022',
    year: '2022',
    link: 'https://tercofinal.streamlit.app/',
  },
];

const ptProjectFixtures: ProjectFixture[] = [
  {
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Sistema de gestão para a empresa de engenharia Climatizar Engenharia Térmica e Automação.',
    category: 'Aplicativo web · ERP',
    period: 'Fev — Jul 2026',
    year: '2026',
  },
  {
    id: 8,
    title: 'ERP Planenrac',
    description:
      'Sistema de gestão interna com controle de projetos, propostas, contatos e financeiro.',
    category: 'Aplicativo web · ERP',
    period: 'Nov 2024 — Ago 2025',
    year: '2025',
  },
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Loja de joias e semijoias online voltada para o público italiano.',
    category: 'E-commerce',
    period: 'Out 2024 — Abr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'Aplicativo do estúdio Alexandre Martins para cadastro de treinos, formulários de saúde e testes físicos dos atletas.',
    category: 'Aplicativo mobile',
    period: 'Mar — Jul 2024',
    year: '2024',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Aplicativo para gestão de tempo utilizando a técnica Flowtime.',
    category: 'Aplicativo web',
    period: 'Jul 2023 — Fev 2024',
    year: '2024',
  },
  {
    id: 4,
    title: 'Website Planenrac',
    description: 'Website da Planenrac Engenharia Térmica.',
    category: 'Website',
    period: 'Mai — Jul 2023',
    year: '2023',
    link: 'https://www.planenrac.com.br',
  },
  {
    id: 6,
    title: 'Dashboard',
    description: 'Dashboard do curso O Terço Final no Futebol.',
    category: 'Dashboard de dados',
    period: 'Jul — Ago 2022',
    year: '2022',
    link: 'https://tercofinal.streamlit.app/',
  },
];

const enProjects: WorkProject[] = enProjectFixtures.map((project) => withImages(project));
const ptProjects: WorkProject[] = ptProjectFixtures.map((project) => withImages(project));

const fallbackProjects: WorkProject[] = [enProjects[0]!, enProjects[2]!].map((project) => ({
  ...project,
  images: [],
  imagesFrame: 'desktop' as const,
}));

const singleImageProjects: WorkProject[] = [
  {
    ...enProjects[0]!,
    images: [enProjects[0]!.images[0]!],
    imagesFrame: 'desktop',
  },
];

const noCategoryProjects: WorkProject[] = [
  {
    id: 12,
    title: 'Featured Project',
    description: 'Project row with a category label.',
    category: 'Web app',
    period: 'Feb — Jul 2026',
    year: '2026',
    images: [],
    imagesFrame: 'desktop',
  },
  {
    id: 10,
    title: 'No Category Project',
    description: 'Project row without a category label.',
    category: '',
    period: 'Feb — Jul 2026',
    year: '2026',
    images: [],
    imagesFrame: 'desktop',
  },
  {
    id: 11,
    title: 'Undated Project',
    description: 'Project row with a non-numeric year.',
    category: 'Web app',
    period: '',
    year: 'TBD',
    images: [],
    imagesFrame: 'desktop',
  },
];

const emptyProjects: WorkProject[] = [];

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

function galleryParts(project: WorkProject, lang: Lang = 'en') {
  const section = screen.getByRole('region', { name: content[lang].work.title });
  const trigger = section.querySelector<HTMLButtonElement>(
    `[data-project-gallery-trigger="${project.id}"]`,
  );
  const dialog = section.querySelector<HTMLDialogElement>(`#project-gallery-${project.id}`);
  if (!trigger || !dialog) {
    throw new Error(`Work is missing the gallery trigger or dialog for project ${project.id}`);
  }
  const close = dialog.querySelector<HTMLButtonElement>('.gallery-close');
  const prev = dialog.querySelector<HTMLButtonElement>('.gallery-prev');
  const next = dialog.querySelector<HTMLButtonElement>('.gallery-next');
  const image = dialog.querySelector<HTMLImageElement>('.gallery-image');
  const counter = dialog.querySelector<HTMLElement>('.gallery-counter');
  const thumbs = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-gallery-thumb]'));
  const visit = dialog.querySelector<HTMLAnchorElement>('.gallery-visit');
  if (!close || !image || !counter) {
    throw new Error(`Gallery dialog for project ${project.id} is missing its core controls`);
  }
  return { section, trigger, dialog, close, prev, next, image, counter, thumbs, visit };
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

function expectNoCategoryWork() {
  const section = screen.getByRole('region', { name: content.en.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  expect(rows).toHaveLength(noCategoryProjects.length);
  const categories = Array.from(section.querySelectorAll<HTMLElement>('.work-category'));
  expect(categories.map((category) => category.textContent)).toEqual(
    noCategoryProjects
      .filter((project) => project.category.length > 0)
      .map((project) => project.category),
  );
  expect(noCategoryProjects.some((project) => project.category.length === 0)).toBe(true);
  noCategoryProjects.forEach((project, i) => {
    const category = rows[i]!.querySelector('.work-category');
    if (project.category) {
      expect(category).not.toBeNull();
      expect(category).toHaveTextContent(project.category);
    } else {
      expect(category).toBeNull();
    }
  });
  expect(section.querySelector('.section-range')).toHaveTextContent('2026');
}

function expectCategoryRowsAligned(viewport: 'mobile' | 'tablet' | 'desktop') {
  const section = screen.getByRole('region', { name: content.en.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row')).filter(
    (row) => !row.classList.contains('featured'),
  );
  const categorized = rows.find((row) => row.querySelector('.work-category'));
  const uncategorized = rows.find((row) => !row.querySelector('.work-category'));
  if (!categorized || !uncategorized) {
    throw new Error('NoCategory story needs categorized and uncategorized work rows');
  }

  const expectedColumns = [
    { selector: '.work-year', column: viewport === 'mobile' ? '3' : '4' },
    { selector: '.work-arrow', column: viewport === 'mobile' ? '4' : '5' },
  ];

  for (const { selector, column } of expectedColumns) {
    const expected = categorized.querySelector<HTMLElement>(selector);
    const actual = uncategorized.querySelector<HTMLElement>(selector);
    if (!expected || !actual) {
      throw new Error(`NoCategory story is missing ${selector}`);
    }
    expect(
      getComputedStyle(expected).gridColumnStart,
      `categorized row ${selector} grid column`,
    ).toBe(column);
    expect(
      getComputedStyle(actual).gridColumnStart,
      `no-category row ${selector} grid column`,
    ).toBe(column);

    const relativeLeft = (row: HTMLElement, element: HTMLElement) =>
      element.getBoundingClientRect().left - row.getBoundingClientRect().left;
    expect(
      Math.abs(relativeLeft(uncategorized, actual) - relativeLeft(categorized, expected)),
      `no-category row ${selector} aligns with categorized row`,
    ).toBeLessThanOrEqual(1);
  }
}

export const NoCategory = {
  args: { lang: 'en' as Lang, projects: noCategoryProjects },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectNoCategoryWork();
    expectCategoryRowsAligned('desktop');
  },
};

export const NoCategoryTablet = {
  args: { lang: 'en' as Lang, projects: noCategoryProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectNoCategoryWork();
    expectCategoryRowsAligned('tablet');
  },
};

export const NoCategoryMobile = {
  args: { lang: 'en' as Lang, projects: noCategoryProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectNoCategoryWork();
    expectCategoryRowsAligned('mobile');
  },
};

export const Empty = {
  args: { lang: 'en' as Lang, projects: emptyProjects },
  play: async () => {
    const section = screen.getByRole('region', { name: content.en.work.title });
    expect(section.querySelectorAll('.work-row')).toHaveLength(0);
    expect(section.querySelector('.section-range')).toBeNull();
  },
};

function workParts(projects: WorkProject[], lang: Lang = 'en') {
  const data = content[lang];
  const section = screen.getByRole('region', { name: data.work.title });
  const heading = screen.getByRole('heading', { level: 2, name: data.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  const categories = Array.from(section.querySelectorAll<HTMLElement>('.work-category'));
  const expectedCategories = projects.filter((project) => project.category.length > 0).length;
  if (rows.length !== projects.length || categories.length !== expectedCategories) {
    throw new Error('Work is missing its project rows or categories');
  }
  return { data, section, heading, rows, categories };
}

function expectWorkRows(
  viewport: 'mobile' | 'tablet' | 'desktop',
  projects: WorkProject[],
  lang: Lang = 'en',
) {
  expectNoHorizontalOverflow();
  const { data, section, heading, rows, categories } = workParts(projects, lang);
  const columnCount = viewport === 'mobile' ? 4 : 5;

  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expect(categories.map((category) => category.textContent)).toEqual(
    projects.filter((project) => project.category.length > 0).map((project) => project.category),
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
    const { rows } = workParts(enProjects);
    const buttons = rows.filter((row) => row.matches('button.work-row--button'));
    expect(buttons, 'all work rows with images are buttons').toHaveLength(enProjects.length);
    const firstButton = buttons[0];
    if (!firstButton) {
      throw new Error('Work is missing its gallery row buttons');
    }
    const firstProject = enProjects[0]!;
    expect(firstButton).toHaveAttribute('type', 'button');
    expect(firstButton).toHaveAttribute('aria-haspopup', 'dialog');
    expect(firstButton).toHaveAttribute('aria-controls', `project-gallery-${firstProject.id}`);
    expect(firstButton.textContent, 'first row is the ERP Climatizar project').toContain(
      firstProject.title,
    );

    await userEvent.tab();

    expect(document.activeElement, 'first tab focuses the first work row button').toBe(firstButton);
    expect(firstButton.matches(':focus-visible'), 'focused work row matches :focus-visible').toBe(
      true,
    );
    const style = getComputedStyle(firstButton);
    expect(style.outlineStyle, 'focused work row outline style').not.toBe('none');
    expect(parseFloat(style.outlineWidth), 'focused work row outline width').toBeGreaterThan(0);
    expect(style.backgroundColor, 'focused work row accent background').toBe('rgb(31, 74, 58)');
    expect(style.color, 'focused work row accent ink').toBe('rgb(248, 246, 238)');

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
    expect(
      getComputedStyle(document.documentElement).overflow,
      'gallery scroll lock applies overflow hidden to the root',
    ).toBe('hidden');
    expect(screen.getByRole('dialog', { name: project.title }), 'accessible dialog name').toBe(
      dialog,
    );
    expect(dialog).toHaveAttribute('aria-labelledby', `project-gallery-title-${project.id}`);
    expectVisibleInViewport(dialog);
    for (const other of screen.getAllByRole('dialog')) {
      expect(other, 'only the selected gallery dialog opens').toBe(dialog);
    }
    for (const other of section.querySelectorAll<HTMLDialogElement>('dialog.project-gallery')) {
      if (other !== dialog) {
        expect(other.open, 'unselected gallery dialogs stay closed').toBe(false);
      }
    }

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
    expect(image.getAttribute('src')).toBe(directusAssetUrl(firstImage!.id, { width: 1600 }));
    expect(image.getAttribute('width')).toBe(String(firstImage!.width));
    expect(image.getAttribute('height')).toBe(String(firstImage!.height));
    expect(image.getAttribute('alt')).toBe(`${t.gallery.screenshotAlt} ${project.title}`);
    expect(screen.getByRole('img', { name: `${t.gallery.screenshotAlt} ${project.title}` })).toBe(
      image,
    );
    expect(screen.getByRole('group', { name: t.gallery.imagesLabel })).toBe(
      dialog.querySelector('.gallery-thumbs'),
    );
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[1]).not.toHaveAttribute('aria-current');

    await userEvent.click(next);
    expect(counter.textContent).toBe(`2 / ${project.images.length}`);
    expect(image.getAttribute('src')).toBe(directusAssetUrl(secondImage!.id, { width: 1600 }));
    expect(image.getAttribute('width')).toBe(String(secondImage!.width));
    expect(image.getAttribute('height')).toBe(String(secondImage!.height));
    expect(image.getAttribute('alt')).toBe(`${t.gallery.screenshotAlt} ${project.title}`);
    expect(thumbs[0]).not.toHaveAttribute('aria-current');
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(prev);
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);

    await userEvent.click(prev);
    const lastIndex = project.images.length - 1;
    const lastImage = project.images[lastIndex]!;
    expect(counter.textContent, 'prev from the first image wraps to the last').toBe(
      `${project.images.length} / ${project.images.length}`,
    );
    expect(image.getAttribute('src')).toBe(directusAssetUrl(lastImage.id, { width: 1600 }));
    expect(thumbs[lastIndex]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');

    await userEvent.click(next);
    expect(counter.textContent, 'next from the last image wraps to the first').toBe(
      `1 / ${project.images.length}`,
    );
    expect(image.getAttribute('src')).toBe(directusAssetUrl(firstImage!.id, { width: 1600 }));
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.keyboard('a');
    expect(counter.textContent, 'unrelated keys do not navigate the gallery').toBe(
      `1 / ${project.images.length}`,
    );

    await userEvent.keyboard('{ArrowRight}');
    expect(counter.textContent).toBe(`2 / ${project.images.length}`);

    await userEvent.keyboard('{ArrowLeft}');
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);

    await userEvent.click(thumbs[2]!);
    expect(counter.textContent).toBe(`3 / ${project.images.length}`);
    expect(image.getAttribute('src')).toBe(
      directusAssetUrl(project.images[2]!.id, { width: 1600 }),
    );
    expect(thumbs[2]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');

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
    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expect(screen.getByRole('button', { name: content.en.work.gallery.close })).toBe(close);
    expect(image.getAttribute('src')).toBe(
      directusAssetUrl(project.images[0]!.id, { width: 1600 }),
    );
    expect(image.getAttribute('alt')).toBe(`Screenshot of ${project.title}`);
    const srcBefore = image.getAttribute('src');

    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowLeft}');
    expect(counter.textContent, 'arrow keys keep the single image in place').toBe('1 / 1');
    expect(image.getAttribute('src'), 'single image src is unchanged').toBe(srcBefore);

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement, 'focus returns to the trigger').toBe(trigger);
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
    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expect(
      getComputedStyle(document.documentElement).overflow,
      'mobile gallery applies the scroll lock',
    ).toBe('hidden');
    await settleLayout();

    expectVisibleInViewport(dialog);
    const controls = dialog.querySelectorAll<HTMLElement>(
      '.gallery-close, .gallery-prev, .gallery-next, .gallery-image, .gallery-counter',
    );
    expect(controls.length, 'mobile gallery renders its controls').toBe(5);
    for (const control of controls) {
      expectVisibleInViewport(control);
    }
    expect(screen.getByRole('button', { name: content.en.work.gallery.close })).toBe(
      dialog.querySelector('.gallery-close'),
    );
    expect(screen.getByRole('button', { name: content.en.work.gallery.previous })).toBe(
      dialog.querySelector('.gallery-prev'),
    );
    expect(screen.getByRole('button', { name: content.en.work.gallery.next })).toBe(
      dialog.querySelector('.gallery-next'),
    );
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
    const { categories } = expectWorkRows('mobile', enProjects);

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
    const { categories } = expectWorkRows('tablet', enProjects);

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
    const { rows, categories } = expectWorkRows('desktop', enProjects);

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
    ).toBe('rgb(19, 32, 27)');
    expect(getComputedStyle(categories[1]!).color, 'work categories use the dark muted token').toBe(
      'rgb(169, 161, 147)',
    );

    expectNoHorizontalOverflow();
  },
};

export const GalleryEscape = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = enProjects[0]!;
    const { trigger, dialog, close } = galleryParts(project);

    await userEvent.click(trigger);
    expect(dialog.open, 'trigger opens the gallery before Escape').toBe(true);
    expect(document.activeElement, 'close button receives focus before Escape').toBe(close);
    expect(document.documentElement).toHaveClass('gallery-open');
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');

    // Synthetic keydown events do not run native <dialog> Escape default actions,
    // so exercise the same close-request path via requestClose().
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    dialog.dispatchEvent(escape);
    expect(escape.defaultPrevented, 'gallery keydown handler does not prevent Escape').toBe(false);

    let cancelFired = false;
    dialog.addEventListener(
      'cancel',
      (event) => {
        cancelFired = true;
        expect(event.cancelable, 'native cancel event is cancelable').toBe(true);
      },
      { once: true },
    );
    dialog.requestClose();
    expect(cancelFired, 'native close request fires a cancel event').toBe(true);
    await waitFor(() => {
      expect(dialog.open, 'native cancel closes the gallery dialog').toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
      expect(document.activeElement, 'focus returns to the trigger after Escape').toBe(trigger);
    });
  },
};

export const GalleryLinks = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const t = content.en.work;
    const linked = enProjects.find((project) => project.id === 7)!;
    const unlinked = enProjects.find((project) => project.id === 9)!;
    expect(unlinked.link, 'ERP Climatizar fixture has no external link').toBeUndefined();
    expect(linked.link, 'Maria Bonita fixture has an external link').toBe(
      'https://maria-bonita.it/',
    );

    const linkedParts = galleryParts(linked);
    await userEvent.click(linkedParts.trigger);
    expect(linkedParts.dialog.open, 'linked project gallery opens').toBe(true);
    expect(screen.getByRole('dialog', { name: linked.title })).toBe(linkedParts.dialog);
    const visit = linkedParts.dialog.querySelector<HTMLAnchorElement>('.gallery-visit');
    expect(visit, 'linked project gallery renders a visit link').not.toBeNull();
    expect(visit).toHaveAttribute('href', 'https://maria-bonita.it/');
    expect(visit).toHaveAttribute('target', '_blank');
    expect(visit).toHaveAttribute('rel', 'noopener');
    expect(visit).toHaveTextContent(t.gallery.visit);
    expect(screen.getByRole('link', { name: new RegExp(t.gallery.visit) })).toBe(visit);

    await userEvent.click(linkedParts.close);
    await waitFor(() => {
      expect(linkedParts.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
    });

    const unlinkedParts = galleryParts(unlinked);
    expect(
      unlinkedParts.dialog.querySelector('.gallery-visit'),
      'unlinked project dialog has no visit link',
    ).toBeNull();
    await userEvent.click(unlinkedParts.trigger);
    expect(unlinkedParts.dialog.open, 'unlinked project gallery opens').toBe(true);
    expect(screen.getByRole('dialog', { name: unlinked.title })).toBe(unlinkedParts.dialog);
    expect(unlinkedParts.dialog.querySelector('.gallery-visit')).toBeNull();
    expect(screen.queryByRole('link', { name: new RegExp(t.gallery.visit) })).toBeNull();

    await userEvent.click(unlinkedParts.close);
    await waitFor(() => {
      expect(unlinkedParts.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
    });
  },
};

export const GalleryPortuguese = {
  args: { lang: 'pt' as Lang, projects: ptProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = ptProjects.find((entry) => entry.id === 4)!;
    expect(project.title).toBe('Website Planenrac');
    const { trigger, dialog, close, prev, next, image, counter, thumbs, visit } = galleryParts(
      project,
      'pt',
    );

    await userEvent.click(trigger);
    expect(dialog.open, 'Portuguese gallery dialog opens').toBe(true);
    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expect(document.activeElement, 'Portuguese close button receives focus').toBe(close);
    expect(close).toHaveAttribute('aria-label', 'Fechar apresentação do projeto');
    expect(prev).toHaveAttribute('aria-label', 'Imagem anterior');
    expect(next).toHaveAttribute('aria-label', 'Próxima imagem');
    expect(screen.getByRole('button', { name: 'Fechar apresentação do projeto' })).toBe(close);
    expect(screen.getByRole('button', { name: 'Imagem anterior' })).toBe(prev);
    expect(screen.getByRole('button', { name: 'Próxima imagem' })).toBe(next);
    expect(image.getAttribute('alt')).toBe('Captura de tela de Website Planenrac');
    expect(screen.getByRole('img', { name: 'Captura de tela de Website Planenrac' })).toBe(image);
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);
    expect(visit).toHaveAttribute('href', 'https://www.planenrac.com.br');
    expect(visit).toHaveTextContent('Visitar site');
    expect(screen.getByRole('link', { name: /Visitar site/ })).toBe(visit);
    expect(screen.getByRole('group', { name: 'Imagens do projeto' })).toBe(
      dialog.querySelector('.gallery-thumbs'),
    );
    expect(thumbs.map((thumb) => thumb.getAttribute('aria-label'))).toEqual(
      project.images.map((_, index) => `Imagem ${index + 1}`),
    );
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(next!);
    expect(counter.textContent).toBe(`2 / ${project.images.length}`);
    expect(image.getAttribute('alt')).toBe('Captura de tela de Website Planenrac');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement).toBe(trigger);
    });
  },
};

export const GalleryMobileFrame = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('mobile');
    const project = enProjects.find((entry) => entry.id === 3)!;
    expect(project.imagesFrame, 'Alexandre Martins uses mobile screenshots').toBe('mobile');
    const { trigger, dialog, close, image, counter } = galleryParts(project);
    const first = project.images[0]!;

    await userEvent.click(trigger);
    expect(dialog.open, 'mobile-frame gallery opens').toBe(true);
    await settleLayout();

    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expectVisibleInViewport(dialog);
    const controls = dialog.querySelectorAll<HTMLElement>(
      '.gallery-close, .gallery-prev, .gallery-next, .gallery-image, .gallery-counter',
    );
    expect(controls.length, 'mobile-frame gallery renders its controls').toBe(5);
    for (const control of controls) {
      expectVisibleInViewport(control);
    }
    expect(screen.getByRole('button', { name: content.en.work.gallery.close })).toBe(close);
    expect(image.getAttribute('src')).toBe(directusAssetUrl(first.id, { width: 720 }));
    expect(image.getAttribute('width')).toBe(String(first.width));
    expect(image.getAttribute('height')).toBe(String(first.height));
    expect(image.getAttribute('alt')).toBe(`Screenshot of ${project.title}`);
    expect(image.classList.contains('gallery-image--mobile'), 'mobile frame image class').toBe(
      true,
    );
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expectNoHorizontalOverflow();

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement).toBe(trigger);
    });
  },
};

export const GalleryTablet = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: tabletGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('tablet');
    const project = enProjects[0]!;
    const { trigger, dialog, close } = galleryParts(project);

    await userEvent.click(trigger);
    expect(dialog.open, 'tablet gallery dialog opens').toBe(true);
    await settleLayout();

    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expectVisibleInViewport(dialog);
    expectVisibleInViewport(close);
    expect(screen.getByRole('button', { name: content.en.work.gallery.close })).toBe(close);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expectNoHorizontalOverflow();

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement).toBe(trigger);
    });
  },
};

export const GalleryDark = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: darkGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const project = enProjects[0]!;
    const { trigger, dialog, close, image, counter } = galleryParts(project);

    await userEvent.click(trigger);
    expect(dialog.open, 'dark-theme gallery dialog opens').toBe(true);
    await settleLayout();

    expect(screen.getByRole('dialog', { name: project.title })).toBe(dialog);
    expectVisibleInViewport(dialog);
    const dialogStyle = getComputedStyle(dialog);
    expect(dialogStyle.backgroundColor, 'dark gallery uses the --term-bg token').toBe(
      'rgb(20, 18, 15)',
    );
    expect(dialogStyle.color, 'dark gallery uses the dark text token').toBe('rgb(236, 231, 220)');
    expect(getComputedStyle(close).color, 'dark gallery close control uses dark ink').toBe(
      'rgb(236, 231, 220)',
    );
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expect(counter.textContent).toBe(`1 / ${project.images.length}`);
    expect(image.getAttribute('src')).toBe(
      directusAssetUrl(project.images[0]!.id, { width: 1600 }),
    );
    expectVisibleInViewport(close);
    expectNoHorizontalOverflow();

    await userEvent.click(close);
    await waitFor(() => {
      expect(dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('gallery-open');
      expect(document.activeElement).toBe(trigger);
    });
  },
};
