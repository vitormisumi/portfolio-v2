import {
  directusAssetUrl,
  type ImagesFrame,
  type ProjectImage,
  type WorkProject,
} from '../content/directus';
import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import Work from './Work.astro';
import {
  darkGlobals,
  desktopGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisible,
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

const DESKTOP_FRAME_WIDTH = 1600;
const MOBILE_FRAME_WIDTH = 720;
const THUMB_WIDTH = 240;

function frameWidthFor(project: WorkProject): number {
  return project.imagesFrame === 'mobile' ? MOBILE_FRAME_WIDTH : DESKTOP_FRAME_WIDTH;
}

function scaledHeight(image: ProjectImage, width: number): number {
  return Math.round((width * image.height) / image.width);
}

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
const unloadedImageProjects: WorkProject[] = enProjects.map((project, index) =>
  index === 1
    ? {
        ...project,
        images: [
          { id: '00000000-0000-0000-0000-000000000000', width: 4096, height: 2304 },
          { id: '00000000-0000-0000-0000-000000000001', width: 4096, height: 2304 },
        ],
      }
    : project,
);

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

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function reducedMotionTransitionRules(): string[] {
  const rules: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let sheetRules: CSSRuleList;
    try {
      sheetRules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(sheetRules)) {
      if (!(rule instanceof CSSMediaRule)) continue;
      if (!rule.conditionText.includes('prefers-reduced-motion')) continue;
      if (!rule.conditionText.includes('reduce')) continue;
      for (const inner of Array.from(rule.cssRules)) {
        if (!(inner instanceof CSSStyleRule)) continue;
        const selector = inner.selectorText;
        const targetsGallery =
          selector.includes('.work-gallery-collapse') || selector.includes('.gallery-expand-hint');
        const disablesTransition =
          inner.style.transition === 'none' ||
          inner.style.transitionProperty === 'none' ||
          inner.style.getPropertyValue('transition') === 'none' ||
          /transition:\s*none/.test(inner.cssText);
        if (targetsGallery && disablesTransition) {
          rules.push(inner.cssText);
        }
      }
    }
  }
  return rules;
}

async function waitForTransitionEnd(section: HTMLElement): Promise<void> {
  await waitFor(
    () => {
      expect(section).not.toHaveAttribute('data-transitioning');
    },
    { timeout: 2500 },
  );
}

function inlineGallery(project: WorkProject, lang: Lang = 'en') {
  const data = content[lang];
  const section = screen.getByRole('region', { name: data.work.title });
  const row = section.querySelector<HTMLButtonElement>(
    `button[data-project-select="${project.id}"]`,
  );
  const panel = section.querySelector<HTMLElement>(`[data-project-panel="${project.id}"]`);
  if (!row || !panel) {
    throw new Error(`Work is missing the inline gallery for project ${project.id}`);
  }
  const region = panel.querySelector<HTMLElement>('.embedded-gallery');
  const expand = panel.querySelector<HTMLButtonElement>('.gallery-expand');
  const image = panel.querySelector<HTMLImageElement>('.gallery-image');
  const counter = panel.querySelector<HTMLElement>('.gallery-counter');
  const prev = panel.querySelector<HTMLButtonElement>('.gallery-prev');
  const next = panel.querySelector<HTMLButtonElement>('.gallery-next');
  const hint = panel.querySelector<HTMLElement>('.gallery-expand-hint');
  const thumbs = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-gallery-thumb]'));
  if (!region || !expand || !image || !counter || !hint) {
    throw new Error(`Inline gallery for project ${project.id} is missing its core controls`);
  }
  return {
    section,
    row,
    panel,
    region,
    expand,
    image,
    counter,
    prev,
    next,
    hint,
    thumbs,
  };
}

function expectNoInlineHeader(
  panel: HTMLElement,
  project: WorkProject,
  index: string,
  lang: Lang = 'en',
) {
  const wrapper = content[lang].work;
  expect(panel.querySelector('.gallery-head'), 'inline gallery has no header block').toBeNull();
  expect(panel.querySelector('.gallery-kicker'), 'inline gallery has no kicker').toBeNull();
  expect(panel.querySelector('.gallery-title'), 'inline gallery has no title heading').toBeNull();
  expect(panel.querySelector('h3'), 'inline gallery has no heading element').toBeNull();
  expect(panel.querySelector('a.gallery-visit'), 'inline gallery has no visit link').toBeNull();
  expect(panel).toHaveAttribute('data-kicker', `${wrapper.label} · ${index}`);
  if (project.link) {
    expect(panel).toHaveAttribute('data-link', project.link);
  } else {
    expect(panel).not.toHaveAttribute('data-link');
  }
}

function expectGalleryBodyFlushWithTrigger(
  inline: ReturnType<typeof inlineGallery>,
  expectedBottomPadding: number,
) {
  const body = inline.panel.querySelector<HTMLElement>('.work-gallery-body');
  expect(body, 'inline gallery has a body wrapper').not.toBeNull();
  const style = getComputedStyle(body!);
  expect(style.paddingTop, 'gallery body has no top padding').toBe('0px');
  expect(
    Number.parseFloat(style.paddingBottom),
    'gallery body retains its bottom spacing',
  ).toBeCloseTo(expectedBottomPadding, 1);

  const rowRect = inline.row.getBoundingClientRect();
  const regionRect = inline.region.getBoundingClientRect();
  expect(
    Math.abs(regionRect.top - rowRect.bottom),
    'embedded gallery top edge aligns with the trigger row bottom edge',
  ).toBeLessThanOrEqual(1);
}

function lightboxParts(lang: Lang = 'en') {
  const data = content[lang];
  const section = screen.getByRole('region', { name: data.work.title });
  const dialog = section.querySelector<HTMLDialogElement>('dialog.work-lightbox');
  if (!dialog) {
    throw new Error('Work is missing the lightbox dialog');
  }
  const kicker = dialog.querySelector<HTMLElement>('.lightbox-kicker');
  const title = dialog.querySelector<HTMLElement>('.lightbox-title');
  const visit = dialog.querySelector<HTMLAnchorElement>('.lightbox-visit');
  const close = dialog.querySelector<HTMLButtonElement>('.lightbox-close');
  const prev = dialog.querySelector<HTMLButtonElement>('.lightbox-prev');
  const next = dialog.querySelector<HTMLButtonElement>('.lightbox-next');
  const rotate = dialog.querySelector<HTMLButtonElement>('.lightbox-rotate');
  const image = dialog.querySelector<HTMLImageElement>('.lightbox-image');
  const counter = dialog.querySelector<HTMLElement>('.lightbox-counter');
  const thumbs = dialog.querySelector<HTMLElement>('.lightbox-thumbs');
  if (
    !kicker ||
    !title ||
    !visit ||
    !close ||
    !prev ||
    !next ||
    !rotate ||
    !image ||
    !counter ||
    !thumbs
  ) {
    throw new Error('Lightbox dialog is missing its core controls');
  }
  return {
    section,
    dialog,
    kicker,
    title,
    visit,
    close,
    prev,
    next,
    rotate,
    image,
    counter,
    thumbs,
  };
}

function parseImageScale(image: HTMLImageElement): number {
  const raw = image.style.scale || getComputedStyle(image).scale || '1';
  if (raw === 'none') return 1;
  const value = Number.parseFloat(raw.trim().split(/\s+/)[0] ?? '1');
  return Number.isFinite(value) ? value : 1;
}

function parseImageTranslate(image: HTMLImageElement): { x: number; y: number } {
  const raw = image.style.translate || getComputedStyle(image).translate || '0px';
  if (raw === 'none') return { x: 0, y: 0 };
  const parts = raw
    .trim()
    .split(/\s+/)
    .map((part) => {
      const value = Number.parseFloat(part);
      return Number.isFinite(value) ? value : 0;
    });
  return { x: parts[0] ?? 0, y: parts[1] ?? 0 };
}

function expectUnzoomedImage(image: HTMLImageElement, label: string): void {
  expect(parseImageScale(image), `${label} scale`).toBeCloseTo(1, 3);
  const translate = parseImageTranslate(image);
  expect(Math.abs(translate.x), `${label} translate X`).toBeLessThanOrEqual(0.01);
  expect(Math.abs(translate.y), `${label} translate Y`).toBeLessThanOrEqual(0.01);
}

function dispatchLightboxPointer(
  frame: HTMLElement,
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  pointerId: number,
  clientX: number,
  clientY: number,
): PointerEvent {
  const event = new PointerEvent(type, {
    pointerId,
    pointerType: 'touch',
    isPrimary: pointerId === 1,
    clientX,
    clientY,
    bubbles: true,
    cancelable: true,
    buttons: type === 'pointerdown' || type === 'pointermove' ? 1 : 0,
  });
  frame.dispatchEvent(event);
  return event;
}

function dispatchTouchDoubleTap(
  frame: HTMLElement,
  clientX: number,
  clientY: number,
  pointerId: number,
): void {
  dispatchLightboxPointer(frame, 'pointerdown', pointerId, clientX, clientY);
  dispatchLightboxPointer(frame, 'pointerup', pointerId, clientX, clientY);
  dispatchLightboxPointer(frame, 'pointerdown', pointerId, clientX, clientY);
  dispatchLightboxPointer(frame, 'pointerup', pointerId, clientX, clientY);
}

function expectImageCoversFrame(
  image: HTMLImageElement,
  frame: HTMLElement,
  axes: { x?: boolean; y?: boolean },
  label: string,
): void {
  const imageRect = image.getBoundingClientRect();
  const frameRect = frame.getBoundingClientRect();
  if (axes.x) {
    expect(imageRect.left, `${label} covers the frame left edge`).toBeLessThanOrEqual(
      frameRect.left + 1,
    );
    expect(imageRect.right, `${label} covers the frame right edge`).toBeGreaterThanOrEqual(
      frameRect.right - 1,
    );
  }
  if (axes.y) {
    expect(imageRect.top, `${label} covers the frame top edge`).toBeLessThanOrEqual(
      frameRect.top + 1,
    );
    expect(imageRect.bottom, `${label} covers the frame bottom edge`).toBeGreaterThanOrEqual(
      frameRect.bottom - 1,
    );
  }
}

function expectImageClampedToFrame(
  image: HTMLImageElement,
  frame: HTMLElement,
  label: string,
): void {
  const imageRect = image.getBoundingClientRect();
  const frameRect = frame.getBoundingClientRect();
  if (imageRect.width >= frameRect.width - 1) {
    expect(imageRect.left, `${label} covers the frame left edge`).toBeLessThanOrEqual(
      frameRect.left + 1,
    );
    expect(imageRect.right, `${label} covers the frame right edge`).toBeGreaterThanOrEqual(
      frameRect.right - 1,
    );
  } else {
    expect(imageRect.left, `${label} stays inside the frame left edge`).toBeGreaterThanOrEqual(
      frameRect.left - 1,
    );
    expect(imageRect.right, `${label} stays inside the frame right edge`).toBeLessThanOrEqual(
      frameRect.right + 1,
    );
  }
  if (imageRect.height >= frameRect.height - 1) {
    expect(imageRect.top, `${label} covers the frame top edge`).toBeLessThanOrEqual(
      frameRect.top + 1,
    );
    expect(imageRect.bottom, `${label} covers the frame bottom edge`).toBeGreaterThanOrEqual(
      frameRect.bottom - 1,
    );
  } else {
    expect(imageRect.top, `${label} stays inside the frame top edge`).toBeGreaterThanOrEqual(
      frameRect.top - 1,
    );
    expect(imageRect.bottom, `${label} stays inside the frame bottom edge`).toBeLessThanOrEqual(
      frameRect.bottom + 1,
    );
  }
}

function expectLightboxImageFillsStage(
  lb: ReturnType<typeof lightboxParts>,
  source: ProjectImage,
  label: string,
): void {
  const stage = lb.dialog.querySelector<HTMLElement>('.lightbox-stage');
  const frame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame');
  expect(stage, `${label} has a stage`).not.toBeNull();
  expect(frame, `${label} has a frame`).not.toBeNull();

  const px = (value: string) => Number.parseFloat(value) || 0;
  const stageRect = stage!.getBoundingClientRect();
  const frameRect = frame!.getBoundingClientRect();
  const imageRect = lb.image.getBoundingClientRect();
  const dialogRect = lb.dialog.getBoundingClientRect();
  const stageStyle = getComputedStyle(stage!);
  const contentLeft = stageRect.left + px(stageStyle.borderLeftWidth) + px(stageStyle.paddingLeft);
  const contentRight =
    stageRect.right - px(stageStyle.borderRightWidth) - px(stageStyle.paddingRight);
  const contentTop = stageRect.top + px(stageStyle.borderTopWidth) + px(stageStyle.paddingTop);
  const contentBottom =
    stageRect.bottom - px(stageStyle.borderBottomWidth) - px(stageStyle.paddingBottom);
  const contentWidth = contentRight - contentLeft;
  const contentHeight = contentBottom - contentTop;

  const visibleNavs = [lb.prev, lb.next].filter(
    (nav) => !nav.hidden && getComputedStyle(nav).display !== 'none',
  );
  // Absolutely positioned overlay navs do not consume flex columns or gaps.
  const inFlowNavs = visibleNavs.filter((nav) => getComputedStyle(nav).position !== 'absolute');
  const gap = px(stageStyle.columnGap);
  const navSpace = inFlowNavs.reduce((total, nav) => {
    const navStyle = getComputedStyle(nav);
    return (
      total + nav.getBoundingClientRect().width + px(navStyle.marginLeft) + px(navStyle.marginRight)
    );
  }, 0);
  const availableWidth = contentWidth - navSpace - gap * inFlowNavs.length;

  expect(frameRect.width, `${label} frame has width`).toBeGreaterThan(0);
  expect(frameRect.height, `${label} frame has height`).toBeGreaterThan(0);
  expect(frameRect.top, `${label} frame top fits the stage content box`).toBeGreaterThanOrEqual(
    contentTop - 1,
  );
  expect(frameRect.bottom, `${label} frame bottom fits the stage content box`).toBeLessThanOrEqual(
    contentBottom + 1,
  );
  expect(frameRect.left, `${label} frame left fits the stage content box`).toBeGreaterThanOrEqual(
    contentLeft - 1,
  );
  expect(frameRect.right, `${label} frame right fits the stage content box`).toBeLessThanOrEqual(
    contentRight + 1,
  );
  expect(
    Math.abs(frameRect.height - contentHeight),
    `${label} frame fills the stage content height`,
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(frameRect.width - availableWidth),
    `${label} frame fills the stage width after nav buttons and gaps`,
  ).toBeLessThanOrEqual(1);

  expect(imageRect.width, `${label} image has width`).toBeGreaterThan(0);
  expect(imageRect.height, `${label} image has height`).toBeGreaterThan(0);
  expect(imageRect.top, `${label} image top fits its frame`).toBeGreaterThanOrEqual(
    frameRect.top - 1,
  );
  expect(imageRect.bottom, `${label} image bottom fits its frame`).toBeLessThanOrEqual(
    frameRect.bottom + 1,
  );
  expect(imageRect.left, `${label} image left fits its frame`).toBeGreaterThanOrEqual(
    frameRect.left - 1,
  );
  expect(imageRect.right, `${label} image right fits its frame`).toBeLessThanOrEqual(
    frameRect.right + 1,
  );
  expect(
    Math.max(imageRect.width / frameRect.width, imageRect.height / frameRect.height),
    `${label} image fills the limiting dimension of its frame`,
  ).toBeGreaterThanOrEqual(0.99);
  expect(
    Math.abs(imageRect.width / imageRect.height - source.width / source.height),
    `${label} image preserves the source aspect ratio`,
  ).toBeLessThan(0.02);
  expect(imageRect.top, `${label} image top fits the stage content box`).toBeGreaterThanOrEqual(
    contentTop - 1,
  );
  expect(imageRect.bottom, `${label} image bottom fits the stage content box`).toBeLessThanOrEqual(
    contentBottom + 1,
  );
  expect(imageRect.left, `${label} image left fits the stage content box`).toBeGreaterThanOrEqual(
    contentLeft - 1,
  );
  expect(imageRect.right, `${label} image right fits the stage content box`).toBeLessThanOrEqual(
    contentRight + 1,
  );
  expect(imageRect.top, `${label} image top fits the dialog`).toBeGreaterThanOrEqual(
    dialogRect.top - 1,
  );
  expect(imageRect.bottom, `${label} image bottom fits the dialog`).toBeLessThanOrEqual(
    dialogRect.bottom + 1,
  );
  expect(imageRect.left, `${label} image left fits the dialog`).toBeGreaterThanOrEqual(
    dialogRect.left - 1,
  );
  expect(imageRect.right, `${label} image right fits the dialog`).toBeLessThanOrEqual(
    dialogRect.right + 1,
  );
}

async function switchProject(project: WorkProject, lang: Lang = 'en') {
  const parts = inlineGallery(project, lang);
  parts.row.scrollIntoView({ block: 'center', behavior: 'instant' });
  await settleLayout();
  await userEvent.click(parts.row);
  await waitFor(() => {
    expect(parts.row).toHaveAttribute('aria-expanded', 'true');
    expect(parts.panel).toHaveClass('is-open');
  });
  await waitForTransitionEnd(parts.section);
  return parts;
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

  expect(section).toHaveClass('work-section');
  expect(getComputedStyle(section).borderTopWidth, 'work section keeps its top divider').toBe(
    '1px',
  );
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
    await waitForComponentScripts();
    const { rows } = workParts(enProjects);
    const buttons = rows.filter((row) => row.matches('button.work-row--button'));
    expect(buttons, 'all work rows with images are selector buttons').toHaveLength(
      enProjects.length,
    );
    const firstButton = buttons[0];
    if (!firstButton) {
      throw new Error('Work is missing its gallery row buttons');
    }
    const firstProject = enProjects[0]!;
    expect(firstButton).toHaveAttribute('type', 'button');
    expect(firstButton).toHaveAttribute('aria-expanded', 'true');
    expect(firstButton).toHaveAttribute('aria-controls', `project-gallery-${firstProject.id}`);
    expect(firstButton).not.toHaveAttribute('aria-haspopup');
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

    const panel = document.getElementById(`project-gallery-${firstProject.id}`);
    expect(panel, 'first row controls the inline gallery panel').not.toBeNull();
    await userEvent.tab();
    expect(
      panel!.contains(document.activeElement),
      'second tab moves into the inline gallery controls, not another dialog',
    ).toBe(true);
    expect(screen.queryByRole('dialog'), 'focus moves without opening a dialog').toBeNull();
    expect(document.documentElement).not.toHaveClass('lightbox-open');

    expectNoHorizontalOverflow();
  },
};

export const InlineGallery = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const t = content.en.work;
    const g = t.gallery;
    const project = enProjects[0]!;
    const { row, panel, region, expand, image, counter, prev, next, hint, thumbs } =
      inlineGallery(project);

    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(row).toHaveClass('featured');
    expect(row.querySelector('.work-arrow')).toHaveTextContent('▾');
    expect(panel).toHaveClass('is-open');
    expect(panel).not.toHaveAttribute('inert');
    expect(panel).not.toHaveAttribute('aria-hidden');
    expect(region).toHaveAttribute('role', 'region');
    expect(region).toHaveAttribute('aria-label', project.title);
    expect(region).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByRole('region', { name: project.title })).toBe(region);
    expectNoInlineHeader(panel, project, '01');

    expect(screen.queryByRole('dialog'), 'inline gallery is not a dialog').toBeNull();
    expect(panel.querySelector('.gallery-close'), 'inline gallery has no close button').toBeNull();
    expect(within(panel).queryByRole('button', { name: g.closeImage })).toBeNull();
    expect(document.documentElement).not.toHaveClass('lightbox-open');
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');

    expect(expand).toHaveAttribute('type', 'button');
    expect(expand).toHaveAttribute('aria-label', `${g.enlargeLabel} ${project.title}`);
    expect(screen.getByRole('button', { name: `${g.enlargeLabel} ${project.title}` })).toBe(expand);
    expect(hint).toHaveTextContent(`${g.enlarge} ⤢`);
    expect(hint).toHaveAttribute('aria-hidden', 'true');
    expect(
      within(panel).queryByRole('link', { name: new RegExp(g.visit) }),
      'unlinked project has no inline visit link',
    ).toBeNull();

    expand.focus();
    await userEvent.keyboard('{Escape}');
    expect(panel, 'Escape does not close the inline gallery').toHaveClass('is-open');
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('dialog')).toBeNull();

    const [firstImage, secondImage, thirdImage] = project.images;
    const frameWidth = frameWidthFor(project);
    expect(project.images.length).toBeGreaterThan(1);
    expect(counter).toHaveTextContent(`1 / ${project.images.length}`);
    expect(image).toHaveAttribute('src', directusAssetUrl(firstImage!.id, { width: frameWidth }));
    expect(image).toHaveAttribute('width', String(frameWidth));
    expect(image).toHaveAttribute('height', String(scaledHeight(firstImage!, frameWidth)));
    expect(image.style.getPropertyValue('--gallery-ratio')).toBe(
      String(frameWidth / scaledHeight(firstImage!, frameWidth)),
    );
    expect(image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[1]).not.toHaveAttribute('aria-current');
    expect(within(panel).getByRole('group', { name: g.imagesLabel })).toBe(
      panel.querySelector('.gallery-thumbs'),
    );
    expect(thumbs.map((thumb) => thumb.getAttribute('aria-label'))).toEqual(
      project.images.map((_, index) => `${g.imageLabel} ${index + 1}`),
    );
    thumbs.forEach((thumb, thumbIndex) => {
      const thumbImage = thumb.querySelector('img');
      const projectImage = project.images[thumbIndex]!;
      expect(thumbImage, `thumbnail ${thumbIndex + 1} has an image`).not.toBeNull();
      expect(thumbImage).toHaveAttribute('width', String(THUMB_WIDTH));
      expect(thumbImage).toHaveAttribute('height', String(scaledHeight(projectImage, THUMB_WIDTH)));
    });

    await userEvent.click(next!);
    expect(counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: frameWidth }));
    expect(image).toHaveAttribute('width', String(frameWidth));
    expect(image).toHaveAttribute('height', String(scaledHeight(secondImage!, frameWidth)));
    expect(image.style.getPropertyValue('--gallery-ratio')).toBe(
      String(frameWidth / scaledHeight(secondImage!, frameWidth)),
    );
    expect(image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');

    await userEvent.click(prev!);
    expect(counter).toHaveTextContent(`1 / ${project.images.length}`);

    await userEvent.click(prev!);
    expect(counter, 'prev from the first image wraps to the last').toHaveTextContent(
      `${project.images.length} / ${project.images.length}`,
    );
    expect(image).toHaveAttribute('src', directusAssetUrl(thirdImage!.id, { width: frameWidth }));
    expect(image).toHaveAttribute('width', String(frameWidth));
    expect(image).toHaveAttribute('height', String(scaledHeight(thirdImage!, frameWidth)));
    expect(thumbs[2]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');

    await userEvent.click(next!);
    expect(counter, 'next from the last image wraps to the first').toHaveTextContent(
      `1 / ${project.images.length}`,
    );
    expect(image).toHaveAttribute('src', directusAssetUrl(firstImage!.id, { width: frameWidth }));
    expect(image).toHaveAttribute('width', String(frameWidth));
    expect(image).toHaveAttribute('height', String(scaledHeight(firstImage!, frameWidth)));
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(thumbs[1]!);
    expect(counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: frameWidth }));
    expect(image).toHaveAttribute('width', String(frameWidth));
    expect(image).toHaveAttribute('height', String(scaledHeight(secondImage!, frameWidth)));
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current');

    expectNoHorizontalOverflow();
  },
};

export const GallerySpacing = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: desktopGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('desktop');
    const inline = inlineGallery(enProjects[0]!);
    expect(inline.row).toHaveAttribute('aria-expanded', 'true');
    expect(inline.panel).toHaveClass('is-open');
    expectGalleryBodyFlushWithTrigger(inline, 18.4);
    expectNoHorizontalOverflow();
  },
};

export const GallerySpacingMobile = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('mobile');
    const inline = inlineGallery(enProjects[0]!);
    expect(inline.row).toHaveAttribute('aria-expanded', 'true');
    expect(inline.panel).toHaveClass('is-open');
    expectGalleryBodyFlushWithTrigger(inline, 14.4);
    expectNoHorizontalOverflow();
  },
};

export const RowSwitch = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const firstProject = enProjects[0]!;
    const secondProject = enProjects[1]!;
    const thirdProject = enProjects[2]!;
    const first = inlineGallery(firstProject);
    const second = inlineGallery(secondProject);
    const third = inlineGallery(thirdProject);
    const section = first.section;

    second.row.scrollIntoView({ block: 'center', behavior: 'instant' });
    await settleLayout();

    expect(second.panel).not.toHaveClass('is-open');
    expect(second.panel).toHaveAttribute('inert');
    expect(second.panel).toHaveAttribute('aria-hidden', 'true');
    expect(second.row).toHaveAttribute('aria-expanded', 'false');
    expect(second.row.querySelector('.work-arrow')).toHaveTextContent('▸');

    await userEvent.click(first.thumbs[2]!);
    expect(first.counter).toHaveTextContent(`3 / ${firstProject.images.length}`);

    const firstHeight = first.panel.getBoundingClientRect().height;
    expect(firstHeight).toBeGreaterThan(0);

    await userEvent.click(second.row);

    expect(second.row, 'clicked row becomes active').toHaveAttribute('aria-expanded', 'true');
    expect(second.row).toHaveClass('featured');
    expect(second.row.querySelector('.work-arrow')).toHaveTextContent('▾');
    expect(first.row, 'previous row becomes inactive').toHaveAttribute('aria-expanded', 'false');
    expect(first.row).not.toHaveClass('featured');
    expect(first.row.querySelector('.work-arrow')).toHaveTextContent('▸');
    expect(second.panel).toHaveClass('is-open');
    expect(second.panel).not.toHaveAttribute('inert');
    expect(second.panel).not.toHaveAttribute('aria-hidden');
    expect(first.panel).not.toHaveClass('is-open');
    expect(first.panel).toHaveAttribute('inert');
    expect(first.panel).toHaveAttribute('aria-hidden', 'true');
    expect(second.counter, 'row switch resets the image to 1').toHaveTextContent(
      `1 / ${secondProject.images.length}`,
    );
    expect(second.image).toHaveAttribute(
      'src',
      directusAssetUrl(secondProject.images[0]!.id, { width: 1600 }),
    );
    expect(second.image).toHaveAttribute('width', '1600');
    expect(second.image).toHaveAttribute(
      'height',
      String(scaledHeight(secondProject.images[0]!, 1600)),
    );
    expect(second.thumbs[0]).toHaveAttribute('aria-current', 'true');
    second.thumbs.forEach((thumb, thumbIndex) => {
      const thumbImage = thumb.querySelector('img');
      expect(thumbImage, `row switch thumbnail ${thumbIndex + 1} has an image`).not.toBeNull();
      expect(thumbImage).toHaveAttribute('width', String(THUMB_WIDTH));
      expect(thumbImage).toHaveAttribute(
        'height',
        String(scaledHeight(secondProject.images[thumbIndex]!, THUMB_WIDTH)),
      );
    });
    expect(section, 'transition marks the section busy').toHaveAttribute(
      'data-transitioning',
      'true',
    );

    for (const panel of [first.panel, second.panel]) {
      const style = getComputedStyle(panel);
      expect(style.transitionProperty).toContain('grid-template-rows');
      expect(style.transitionDuration).toContain('0.52s');
      expect(style.transitionTimingFunction).toMatch(/cubic-bezier\(0\.22,\s*0\.8,\s*0\.25,\s*1\)/);
    }

    third.row.click();
    expect(second.row, 'rapid click during transition is ignored').toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(third.row).toHaveAttribute('aria-expanded', 'false');
    expect(third.panel).not.toHaveClass('is-open');

    await nextFrame();
    await delay(120);
    const firstDuring = first.panel.getBoundingClientRect().height;
    const secondDuring = second.panel.getBoundingClientRect().height;
    expect(firstDuring, 'old panel collapses during the transition').toBeGreaterThan(0);
    expect(firstDuring).toBeLessThan(firstHeight);
    expect(secondDuring, 'new panel opens during the transition').toBeGreaterThan(0);

    await waitForTransitionEnd(section);
    const secondHeight = second.panel.getBoundingClientRect().height;
    expect(first.panel.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    expect(secondHeight).toBeGreaterThan(0);
    expect(secondDuring).toBeLessThan(secondHeight);
    expect(second.row).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(second.thumbs[1]!);
    expect(second.counter).toHaveTextContent(`2 / ${secondProject.images.length}`);
    first.row.scrollIntoView({ block: 'center', behavior: 'instant' });
    await settleLayout();
    await userEvent.click(first.row);
    expect(first.row).toHaveAttribute('aria-expanded', 'true');
    expect(first.panel).toHaveClass('is-open');
    expect(first.counter, 'switching back resets to image 1').toHaveTextContent(
      `1 / ${firstProject.images.length}`,
    );
    expect(first.image).toHaveAttribute(
      'src',
      directusAssetUrl(firstProject.images[0]!.id, { width: 1600 }),
    );
    expect(first.image).toHaveAttribute('width', '1600');
    expect(first.image).toHaveAttribute(
      'height',
      String(scaledHeight(firstProject.images[0]!, 1600)),
    );
    expect(first.thumbs[0]).toHaveAttribute('aria-current', 'true');
    expect(section).toHaveAttribute('data-transitioning', 'true');
    await waitForTransitionEnd(section);
    expect(second.panel.getBoundingClientRect().height).toBeLessThanOrEqual(1);

    expectNoHorizontalOverflow();
  },
};

export const RowSwitchScrollStable = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('mobile');
    const first = inlineGallery(enProjects[0]!);
    const targetProject = enProjects[1]!;
    const target = inlineGallery(targetProject);
    target.row.scrollIntoView({ block: 'start', behavior: 'instant' });
    await settleLayout();
    const scrollBefore = window.scrollY;
    expect(scrollBefore, 'page scrolls before switching rows').toBeGreaterThan(200);
    expect(first.panel).toHaveClass('is-open');

    await userEvent.click(target.row);
    expect(target.section).toHaveAttribute('data-transitioning', 'true');
    await waitForTransitionEnd(target.section);
    await settleLayout();

    expect(
      window.scrollY,
      'row switch leaves the page scroll position untouched',
    ).toBeGreaterThanOrEqual(scrollBefore - 1);
    expect(window.scrollY).toBeLessThanOrEqual(scrollBefore + 1);
    expect(target.row).toHaveAttribute('aria-expanded', 'true');
    expect(target.panel).toHaveClass('is-open');
    expect(first.panel).not.toHaveClass('is-open');
    expect(target.counter).toHaveTextContent(`1 / ${targetProject.images.length}`);
    expectNoHorizontalOverflow();
  },
};

export const RowSwitchScrollStableWithFollowingSections = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    const first = inlineGallery(enProjects[0]!);
    const lastProject = enProjects[enProjects.length - 1]!;
    const last = inlineGallery(lastProject);
    const following = document.createElement('section');
    following.dataset.scrollProbe = 'true';
    following.setAttribute('aria-label', 'Following page sections');
    const followingSpacer = document.createElement('div');
    followingSpacer.setAttribute('style', 'min-height: 1000px');
    following.append(followingSpacer);
    first.section.insertAdjacentElement('afterend', following);
    try {
      await settleLayout();
      last.row.scrollIntoView({ block: 'start', behavior: 'instant' });
      await settleLayout();
      const scrollBefore = window.scrollY;
      expect(scrollBefore, 'page scrolls before switching to the last work row').toBeGreaterThan(0);
      const followingRect = following.getBoundingClientRect();
      expect(
        followingRect.top,
        'following page section is visible below the last work row',
      ).toBeLessThan(window.innerHeight);
      expect(followingRect.bottom).toBeGreaterThan(0);
      expect(first.panel).toHaveClass('is-open');

      await userEvent.click(last.row);
      expect(last.section).toHaveAttribute('data-transitioning', 'true');
      await waitForTransitionEnd(last.section);
      await settleLayout();

      expect(
        window.scrollY,
        'switching to the last row leaves the page scroll position untouched',
      ).toBeGreaterThanOrEqual(scrollBefore - 1);
      expect(window.scrollY).toBeLessThanOrEqual(scrollBefore + 1);
      expect(last.row).toHaveAttribute('aria-expanded', 'true');
      expect(last.panel).toHaveClass('is-open');
      expect(first.panel).not.toHaveClass('is-open');
      expect(last.counter).toHaveTextContent(`1 / ${lastProject.images.length}`);
    } finally {
      following.remove();
    }
  },
};

export const ReducedMotion = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const firstProject = enProjects[0]!;
    const secondProject = enProjects[1]!;
    const first = inlineGallery(firstProject);
    const second = inlineGallery(secondProject);
    const reducedRuleText = reducedMotionTransitionRules().join('\n');
    expect(
      reducedRuleText,
      'stylesheet defines reduced-motion transition rules for the inline panel',
    ).toContain('.work-gallery-collapse');
    expect(
      reducedRuleText,
      'stylesheet defines reduced-motion transition rules for the enlarge hint',
    ).toContain('.gallery-expand-hint');

    // Vitest browser CDP/media emulation is disabled in this repository's config,
    // so apply the stylesheet's own reduced-motion rules to verify their computed effect.
    const probe = document.createElement('style');
    probe.dataset.reducedMotionProbe = 'true';
    probe.textContent = reducedRuleText;
    document.head.append(probe);
    const originalMatchMedia = window.matchMedia;
    try {
      void first.panel.offsetHeight;
      expect(
        getComputedStyle(first.panel).transitionDuration,
        'reduced-motion rules compute no inline panel transition',
      ).toBe('0s');
      expect(
        getComputedStyle(second.panel).transitionDuration,
        'incoming panel also computes no transition duration under reduced motion',
      ).toBe('0s');
      expect(
        getComputedStyle(first.hint).transitionDuration,
        'reduced-motion rules compute no enlarge hint transition',
      ).toBe('0s');

      window.matchMedia = ((query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList) as typeof window.matchMedia;
      window.scrollTo({ top: 100, behavior: 'instant' });
      await settleLayout();
      const rowRect = second.row.getBoundingClientRect();
      expect(rowRect.bottom, 'target row is scrolled into view').toBeGreaterThan(0);
      expect(rowRect.top).toBeLessThan(window.innerHeight);
      const scrollBefore = window.scrollY;
      expect(scrollBefore, 'page scrolls before the reduced-motion switch').toBeGreaterThan(0);
      await userEvent.click(second.row);
      expect(second.row).toHaveAttribute('aria-expanded', 'true');
      expect(second.panel).toHaveClass('is-open');
      expect(first.panel).not.toHaveClass('is-open');
      expect(first.panel).toHaveAttribute('inert');
      expect(
        second.section,
        'reduced motion switches without starting the busy transition',
      ).not.toHaveAttribute('data-transitioning');
      expect(second.counter).toHaveTextContent(`1 / ${secondProject.images.length}`);
      await nextFrame();
      expect(first.panel.getBoundingClientRect().height).toBeLessThanOrEqual(1);
      expect(second.panel.getBoundingClientRect().height).toBeGreaterThan(0);
      expect(
        window.scrollY,
        'reduced-motion row switch leaves the page scroll position untouched',
      ).toBeGreaterThanOrEqual(scrollBefore - 1);
      expect(window.scrollY).toBeLessThanOrEqual(scrollBefore + 1);
    } finally {
      probe.remove();
      window.matchMedia = originalMatchMedia;
    }
  },
};

export const RowSwitchUnloadedImage = {
  args: { lang: 'en' as Lang, projects: unloadedImageProjects },
  play: async () => {
    await waitForComponentScripts();
    const first = inlineGallery(unloadedImageProjects[0]!);
    const targetProject = unloadedImageProjects[1]!;
    const target = inlineGallery(targetProject);
    target.row.scrollIntoView({ block: 'center', behavior: 'instant' });
    await settleLayout();
    const firstHeight = first.panel.getBoundingClientRect().height;
    expect(firstHeight).toBeGreaterThan(0);
    expect(target.image.naturalWidth, 'target image is not loaded before the row switch').toBe(0);
    expect(target.image).toHaveAttribute(
      'src',
      directusAssetUrl(targetProject.images[0]!.id, { width: 1600 }),
    );
    expect(target.image).toHaveAttribute('width', '1600');
    expect(target.image).toHaveAttribute(
      'height',
      String(scaledHeight(targetProject.images[0]!, 1600)),
    );
    const targetRatio = 1600 / scaledHeight(targetProject.images[0]!, 1600);
    expect(target.image.style.getPropertyValue('--gallery-ratio')).toBe(String(targetRatio));

    await userEvent.click(target.row);
    expect(target.section).toHaveAttribute('data-transitioning', 'true');
    expect(target.panel).toHaveClass('is-open');
    await nextFrame();
    await delay(120);
    const targetDuring = target.panel.getBoundingClientRect().height;
    expect(targetDuring).toBeGreaterThan(0);

    await waitForTransitionEnd(target.section);
    await settleLayout();
    expect(
      target.image.naturalWidth,
      'target image is still not loaded when the transition completes',
    ).toBe(0);
    expect(target.image.style.getPropertyValue('--gallery-ratio')).toBe(String(targetRatio));
    const panelRect = target.panel.getBoundingClientRect();
    const regionRect = target.region.getBoundingClientRect();
    const inner = target.panel.querySelector<HTMLElement>('.work-gallery-collapse-inner');
    expect(inner, 'inline panel has a collapsible inner wrapper').not.toBeNull();
    const innerHeight = inner!.getBoundingClientRect().height;
    expect(
      Math.abs(innerHeight - inner!.scrollHeight),
      'expanded panel height matches its full content height instead of a truncated box',
    ).toBeLessThanOrEqual(2);
    expect(regionRect.top).toBeGreaterThanOrEqual(panelRect.top - 1);
    expect(
      regionRect.bottom,
      'unloaded image panel content is not clipped at the bottom',
    ).toBeLessThanOrEqual(panelRect.bottom + 1);
    const imageRect = target.image.getBoundingClientRect();
    expect(
      imageRect.height,
      'unloaded image still reserves its aspect-ratio height',
    ).toBeGreaterThan(100);
    expect(imageRect.bottom).toBeLessThanOrEqual(regionRect.bottom + 1);
    expect(panelRect.height).toBeGreaterThan(targetDuring);
    expect(first.panel.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    expect(target.image.naturalWidth).toBe(0);
  },
};

export const Lightbox = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const t = content.en.work;
    const g = t.gallery;
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    const lb = lightboxParts('en');

    expectNoInlineHeader(inline.panel, project, '01');
    expect(lb.dialog.open, 'lightbox starts closed').toBe(false);
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(inline.expand);
    expect(lb.dialog.open, 'inline image opens the lightbox').toBe(true);
    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expect(lb.dialog).toHaveAttribute('aria-labelledby', 'work-lightbox-title');
    expect(lb.title).toHaveTextContent(project.title);
    expect(lb.title).toHaveAttribute('id', 'work-lightbox-title');
    expect(lb.kicker).toHaveTextContent(`${t.label} · 01`);
    expect(lb.kicker.textContent, 'lightbox kicker comes from the panel data').toBe(
      inline.panel.dataset.kicker,
    );
    expect(document.documentElement).toHaveClass('lightbox-open');
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expect(document.activeElement, 'close button receives focus').toBe(lb.close);
    expect(lb.close).toHaveAttribute('aria-label', g.closeImage);
    expect(within(lb.dialog).getByRole('button', { name: g.closeImage })).toBe(lb.close);
    expect(lb.visit.hidden, 'unlinked project has no lightbox visit link').toBe(true);
    expect(within(lb.dialog).queryByRole('link', { name: new RegExp(g.visit) })).toBeNull();

    const rect = lb.dialog.getBoundingClientRect();
    expect(Math.abs(rect.width - (window.innerWidth - 32))).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.height - (window.innerHeight - 32))).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.left - 16)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.top - 16)).toBeLessThanOrEqual(1);

    const desktopPrevStyle = getComputedStyle(lb.prev);
    const desktopNextStyle = getComputedStyle(lb.next);
    expect(desktopPrevStyle.position, 'desktop lightbox prev nav stays in flow').toBe('static');
    expect(desktopNextStyle.position, 'desktop lightbox next nav stays in flow').toBe('static');
    expect(
      getComputedStyle(lb.rotate).display,
      'desktop lightbox hides the mobile rotate control',
    ).toBe('none');
    const desktopStage = lb.dialog.querySelector<HTMLElement>('.lightbox-stage');
    const desktopFrame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame');
    expect(desktopStage, 'desktop lightbox has a stage').not.toBeNull();
    expect(desktopFrame, 'desktop lightbox has a frame').not.toBeNull();
    expect(
      getComputedStyle(desktopFrame!).touchAction,
      'desktop lightbox frame does not force touch-action none',
    ).not.toBe('none');
    expectUnzoomedImage(lb.image, 'desktop lightbox');
    const desktopStageStyle = getComputedStyle(desktopStage!);
    expect(desktopStageStyle.paddingTop, 'desktop lightbox stage keeps top padding').toBe('16px');
    expect(desktopStageStyle.paddingLeft, 'desktop lightbox stage keeps left padding').toBe(
      '18.4px',
    );
    expect(desktopStageStyle.paddingRight, 'desktop lightbox stage keeps right padding').toBe(
      '18.4px',
    );
    const desktopStageRect = desktopStage!.getBoundingClientRect();
    const desktopStageContentWidth =
      desktopStageRect.width -
      Number.parseFloat(desktopStageStyle.paddingLeft) -
      Number.parseFloat(desktopStageStyle.paddingRight);
    const desktopFrameRect = desktopFrame!.getBoundingClientRect();
    expect(
      desktopFrameRect.width,
      'desktop lightbox frame is narrower than the stage content width because navs occupy flex lanes',
    ).toBeLessThan(desktopStageContentWidth - 1);
    const desktopGap = Number.parseFloat(desktopStageStyle.columnGap) || 0;
    const desktopNavWidth =
      lb.prev.getBoundingClientRect().width + lb.next.getBoundingClientRect().width;
    expect(
      Math.abs(
        desktopFrameRect.width - (desktopStageContentWidth - desktopNavWidth - desktopGap * 2),
      ),
      'desktop lightbox frame takes the stage content width minus in-flow nav lanes and gaps',
    ).toBeLessThanOrEqual(1);

    const [firstImage, secondImage, thirdImage] = project.images;
    const frameWidth = frameWidthFor(project);
    expect(lb.image).toHaveAttribute(
      'src',
      directusAssetUrl(firstImage!.id, { width: frameWidth }),
    );
    expect(lb.image).toHaveAttribute('width', String(frameWidth));
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(firstImage!, frameWidth)));
    expect(lb.image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
    const imageStyle = getComputedStyle(lb.image);
    expect(imageStyle.objectFit).toBe('contain');
    expect(imageStyle.maxHeight).toBe('100%');
    const imageRect = lb.image.getBoundingClientRect();
    const stageRect = lb.dialog.querySelector('.lightbox-stage')!.getBoundingClientRect();
    expect(imageRect.width).toBeGreaterThan(0);
    expect(imageRect.height).toBeGreaterThan(0);
    expect(imageRect.top).toBeGreaterThanOrEqual(stageRect.top - 1);
    expect(imageRect.bottom).toBeLessThanOrEqual(stageRect.bottom + 1);
    expect(imageRect.left).toBeGreaterThanOrEqual(stageRect.left - 1);
    expect(imageRect.right).toBeLessThanOrEqual(stageRect.right + 1);
    expectLightboxImageFillsStage(lb, firstImage!, 'lightbox');

    expect(lb.counter).toHaveTextContent(`1 / ${project.images.length}`);
    expect(lb.thumbs).toHaveAttribute('role', 'group');
    expect(lb.thumbs).toHaveAttribute('aria-label', g.imagesLabel);
    expect(lb.thumbs.hidden).toBe(false);
    const lbThumbs = Array.from(
      lb.thumbs.querySelectorAll<HTMLButtonElement>('[data-lightbox-thumb]'),
    );
    expect(lbThumbs).toHaveLength(project.images.length);
    expect(lbThumbs.map((thumb) => thumb.getAttribute('aria-label'))).toEqual(
      project.images.map((_, index) => `${g.imageLabel} ${index + 1}`),
    );
    lbThumbs.forEach((thumb, thumbIndex) => {
      const thumbImage = thumb.querySelector('img');
      const projectImage = project.images[thumbIndex]!;
      expect(thumbImage, `lightbox thumbnail ${thumbIndex + 1} has an image`).not.toBeNull();
      expect(thumbImage).toHaveAttribute('src', directusAssetUrl(projectImage.id, { width: 240 }));
      expect(thumbImage).toHaveAttribute('width', String(THUMB_WIDTH));
      expect(thumbImage).toHaveAttribute('height', String(scaledHeight(projectImage, THUMB_WIDTH)));
    });
    expect(lbThumbs[0]).toHaveAttribute('aria-current', 'true');
    expect(lbThumbs[1]).not.toHaveAttribute('aria-current');
    expect(lb.prev.hidden).toBe(false);
    expect(lb.next.hidden).toBe(false);
    expect(lb.prev).toHaveAttribute('aria-label', g.previous);
    expect(lb.next).toHaveAttribute('aria-label', g.next);
    expect(within(lb.dialog).getByRole('button', { name: g.previous })).toBe(lb.prev);
    expect(within(lb.dialog).getByRole('button', { name: g.next })).toBe(lb.next);

    await userEvent.click(lb.next);
    expect(lb.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(lb.image).toHaveAttribute(
      'src',
      directusAssetUrl(secondImage!.id, { width: frameWidth }),
    );
    expect(lb.image).toHaveAttribute('width', String(frameWidth));
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(secondImage!, frameWidth)));
    expect(lbThumbs[1]).toHaveAttribute('aria-current', 'true');
    expect(lbThumbs[0]).not.toHaveAttribute('aria-current');
    expect(inline.counter, 'inline gallery counter follows the lightbox').toHaveTextContent(
      `2 / ${project.images.length}`,
    );
    expect(inline.image).toHaveAttribute(
      'src',
      directusAssetUrl(secondImage!.id, { width: frameWidth }),
    );
    expect(inline.image).toHaveAttribute('height', String(scaledHeight(secondImage!, frameWidth)));
    expect(inline.thumbs[1]).toHaveAttribute('aria-current', 'true');

    await userEvent.keyboard('{ArrowRight}');
    expect(lb.counter).toHaveTextContent(`3 / ${project.images.length}`);
    expect(lb.image).toHaveAttribute('src', directusAssetUrl(thirdImage!.id, { width: 1600 }));
    expect(inline.image).toHaveAttribute('src', directusAssetUrl(thirdImage!.id, { width: 1600 }));
    await userEvent.keyboard('{ArrowRight}');
    expect(lb.counter, 'arrow right wraps to the first image').toHaveTextContent(
      `1 / ${project.images.length}`,
    );
    await userEvent.keyboard('{ArrowLeft}');
    expect(lb.counter, 'arrow left wraps to the last image').toHaveTextContent(
      `${project.images.length} / ${project.images.length}`,
    );
    await userEvent.keyboard('a');
    expect(lb.counter, 'unrelated keys do not navigate').toHaveTextContent(
      `${project.images.length} / ${project.images.length}`,
    );

    await userEvent.click(lbThumbs[1]!);
    expect(lb.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(lb.image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: 1600 }));
    expect(inline.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(inline.image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: 1600 }));
    expect(lbThumbs[1]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open, 'close button closes the lightbox').toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
      expect(document.activeElement, 'focus returns to the inline image button').toBe(
        inline.expand,
      );
    });
    expect(inline.counter, 'inline gallery stays on the inspected image').toHaveTextContent(
      `2 / ${project.images.length}`,
    );
    expect(inline.image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: 1600 }));

    await userEvent.click(inline.expand);
    expect(lb.dialog.open, 'lightbox reopens from the inline image').toBe(true);
    expect(lb.counter, 'reopening keeps the synced image').toHaveTextContent(
      `2 / ${project.images.length}`,
    );
    expect(lb.image).toHaveAttribute('src', directusAssetUrl(secondImage!.id, { width: 1600 }));
    expect(document.activeElement).toBe(lb.close);

    await userEvent.click(lb.title);
    expect(lb.dialog.open, 'clicking inside the lightbox keeps it open').toBe(true);

    lb.dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await waitFor(() => {
      expect(lb.dialog.open, 'backdrop click closes the lightbox').toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement, 'focus returns to the inline image after backdrop close').toBe(
        inline.expand,
      );
    });

    expectNoHorizontalOverflow();
  },
};

export const SingleImage = {
  args: { lang: 'en' as Lang, projects: singleImageProjects },
  play: async () => {
    await waitForComponentScripts();
    const g = content.en.work.gallery;
    const project = singleImageProjects[0]!;
    const inline = inlineGallery(project);

    expect(inline.row).toHaveAttribute('aria-expanded', 'true');
    expect(inline.panel).toHaveClass('is-open');
    expect(inline.panel.querySelector('.gallery-nav'), 'single image has no inline nav').toBeNull();
    expect(
      inline.panel.querySelector('.gallery-thumbs'),
      'single image has no inline thumbnails',
    ).toBeNull();
    expect(inline.prev).toBeNull();
    expect(inline.next).toBeNull();
    expect(inline.thumbs).toHaveLength(0);
    expect(inline.counter).toHaveTextContent('1 / 1');
    const frameWidth = frameWidthFor(project);
    const projectImage = project.images[0]!;
    expect(inline.image).toHaveAttribute(
      'src',
      directusAssetUrl(projectImage.id, { width: frameWidth }),
    );
    expect(inline.image).toHaveAttribute('width', String(frameWidth));
    expect(inline.image).toHaveAttribute('height', String(scaledHeight(projectImage, frameWidth)));
    expect(inline.expand).toHaveAttribute('aria-label', `${g.enlargeLabel} ${project.title}`);
    expect(screen.getByRole('button', { name: `${g.enlargeLabel} ${project.title}` })).toBe(
      inline.expand,
    );

    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'single-image lightbox opens').toBe(true);
    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expect(lb.prev.hidden, 'single image has no lightbox prev button').toBe(true);
    expect(lb.next.hidden, 'single image has no lightbox next button').toBe(true);
    expect(lb.thumbs.hidden, 'single image has no lightbox thumbnails').toBe(true);
    expect(lb.thumbs.querySelectorAll('[data-lightbox-thumb]')).toHaveLength(0);
    expect(within(lb.dialog).queryByRole('button', { name: g.previous })).toBeNull();
    expect(within(lb.dialog).queryByRole('button', { name: g.next })).toBeNull();
    expect(within(lb.dialog).queryByRole('group', { name: g.imagesLabel })).toBeNull();
    expect(lb.counter).toHaveTextContent('1 / 1');
    expect(lb.image).toHaveAttribute(
      'src',
      directusAssetUrl(projectImage.id, { width: frameWidth }),
    );
    expect(lb.image).toHaveAttribute('width', String(frameWidth));
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(projectImage, frameWidth)));
    expect(lb.image).toHaveAttribute('alt', `${g.screenshotAlt} ${project.title}`);
    const srcBefore = lb.image.getAttribute('src');

    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowLeft}');
    expect(lb.counter, 'arrow keys keep the single image in place').toHaveTextContent('1 / 1');
    expect(lb.image).toHaveAttribute('src', srcBefore!);
    expect(inline.image).toHaveAttribute('src', srcBefore!);

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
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
    const g = content.en.work.gallery;
    const inline = inlineGallery(project);

    expect(inline.panel).toHaveClass('is-open');
    expectVisibleInViewport(inline.panel);
    expectVisibleInViewport(inline.region);
    expectVisibleInViewport(inline.expand);
    expectVisibleInViewport(inline.image);
    expectVisibleInViewport(inline.prev!);
    expectVisibleInViewport(inline.next!);
    expectVisibleInViewport(inline.counter);
    const inlineClip = inline.panel.querySelector<HTMLElement>('.work-gallery-collapse-inner');
    expect(inlineClip, 'inline gallery has a collapsible clipping ancestor').not.toBeNull();
    const inlineClipRect = inlineClip!.getBoundingClientRect();
    expect(
      inlineClipRect.left,
      'inline clipping ancestor reaches the left viewport edge on mobile',
    ).toBeLessThanOrEqual(1);
    expect(
      inlineClipRect.right,
      'inline clipping ancestor reaches the right viewport edge on mobile',
    ).toBeGreaterThanOrEqual(window.innerWidth - 1);
    expect(
      Math.abs(inlineClipRect.width - window.innerWidth),
      'inline clipping ancestor spans the mobile viewport width',
    ).toBeLessThanOrEqual(1);
    const inlineRegionRect = inline.region.getBoundingClientRect();
    expect(
      Math.abs(inlineRegionRect.left),
      'embedded gallery reaches the left viewport edge on mobile',
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(inlineRegionRect.right - window.innerWidth),
      'embedded gallery reaches the right viewport edge on mobile',
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(inlineRegionRect.width - window.innerWidth),
      'embedded gallery spans the mobile viewport width',
    ).toBeLessThanOrEqual(1);
    const inlineVisibleLeft = Math.max(inlineRegionRect.left, inlineClipRect.left);
    const inlineVisibleRight = Math.min(inlineRegionRect.right, inlineClipRect.right);
    expect(
      inlineVisibleLeft,
      'inline gallery is unclipped at the left viewport edge',
    ).toBeLessThanOrEqual(1);
    expect(
      inlineVisibleRight,
      'inline gallery is unclipped at the right viewport edge',
    ).toBeGreaterThanOrEqual(window.innerWidth - 1);
    expect(
      inlineRegionRect.left,
      'inline gallery stays inside its clipping ancestor on the left',
    ).toBeGreaterThanOrEqual(inlineClipRect.left - 1);
    expect(
      inlineRegionRect.right,
      'inline gallery stays inside its clipping ancestor on the right',
    ).toBeLessThanOrEqual(inlineClipRect.right + 1);
    expect(
      inline.image.getBoundingClientRect().width,
      'inline landscape image is wider than before on mobile',
    ).toBeGreaterThan(window.innerWidth * 0.7);
    inline.region.scrollIntoView({ block: 'center', behavior: 'instant' });
    await settleLayout();
    for (const nav of [inline.prev!, inline.next!]) {
      const navRect = nav.getBoundingClientRect();
      const hit = document.elementFromPoint(
        navRect.left + navRect.width / 2,
        navRect.top + navRect.height / 2,
      );
      expect(
        hit === nav || (hit !== null && nav.contains(hit)),
        `inline nav ${nav.className} is hit-testable at its center on mobile`,
      ).toBe(true);
    }
    const hintStyle = getComputedStyle(inline.hint);
    expect(hintStyle.opacity, 'enlarge hint is visible on small screens').toBe('1');
    expect(inline.hint).toHaveTextContent(`${g.enlarge} ⤢`);
    expectVisible(inline.hint);
    expect(inline.counter).toHaveTextContent(`1 / ${project.images.length}`);
    expectNoHorizontalOverflow();

    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'inline image opens the lightbox on mobile').toBe(true);
    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    await settleLayout();

    const rect = lb.dialog.getBoundingClientRect();
    expect(Math.abs(rect.width - window.innerWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.height - window.innerHeight)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.top)).toBeLessThanOrEqual(1);
    const mobileImageStyle = getComputedStyle(lb.image);
    expect(mobileImageStyle.maxHeight, 'mobile lightbox image is not capped below its stage').toBe(
      '100%',
    );
    expect(mobileImageStyle.objectFit).toBe('contain');
    const mobileImageRect = lb.image.getBoundingClientRect();
    const mobileStage = lb.dialog.querySelector<HTMLElement>('.lightbox-stage');
    expect(mobileStage, 'mobile lightbox has a stage').not.toBeNull();
    const mobileStageRect = mobileStage!.getBoundingClientRect();
    expect(mobileImageRect.width).toBeGreaterThan(0);
    expect(mobileImageRect.height).toBeGreaterThan(0);
    expect(
      mobileImageRect.width,
      'mobile lightbox landscape image fills the viewport width',
    ).toBeGreaterThanOrEqual(window.innerWidth - 2);
    expect(mobileImageRect.top).toBeGreaterThanOrEqual(mobileStageRect.top - 1);
    expect(mobileImageRect.bottom).toBeLessThanOrEqual(mobileStageRect.bottom + 1);
    expect(mobileImageRect.left).toBeGreaterThanOrEqual(mobileStageRect.left - 1);
    expect(mobileImageRect.right).toBeLessThanOrEqual(mobileStageRect.right + 1);
    expectLightboxImageFillsStage(lb, project.images[0]!, 'mobile lightbox');
    for (const control of [lb.close, lb.prev, lb.next, lb.image, lb.counter, lb.thumbs]) {
      expectVisibleInViewport(control);
    }
    expect(within(lb.dialog).getByRole('button', { name: g.closeImage })).toBe(lb.close);
    expect(within(lb.dialog).getByRole('button', { name: g.previous })).toBe(lb.prev);
    expect(within(lb.dialog).getByRole('button', { name: g.next })).toBe(lb.next);
    expectVisibleInViewport(lb.rotate);
    expect(within(lb.dialog).getByRole('button', { name: g.rotate })).toBe(lb.rotate);
    expect(lb.rotate).toHaveAttribute('type', 'button');
    expect(lb.rotate).toHaveTextContent('⟳');
    expectNoHorizontalOverflow();

    const lightboxStage = lb.dialog.querySelector<HTMLElement>('.lightbox-stage')!;
    const lightboxFrame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame')!;
    const source = project.images[0]!;
    const preRotation = lb.image.getBoundingClientRect();
    expect(
      Math.abs(preRotation.width / preRotation.height - source.width / source.height),
    ).toBeLessThan(0.02);
    const expectUnrotatedRotation = () => {
      expect(['none', '0deg']).toContain(getComputedStyle(lb.image).rotate);
      const rect = lb.image.getBoundingClientRect();
      expect(Math.abs(rect.width - preRotation.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.height - preRotation.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(rect.width / rect.height - source.width / source.height)).toBeLessThan(0.02);
    };
    const expectRotatedFitsLightbox = (label: string) => {
      const frameRect = lightboxFrame.getBoundingClientRect();
      const stageRect = lightboxStage.getBoundingClientRect();
      const dialogRect = lb.dialog.getBoundingClientRect();
      const imageRect = lb.image.getBoundingClientRect();
      const boxes: [string, DOMRect][] = [
        ['frame', frameRect],
        ['stage', stageRect],
        ['dialog', dialogRect],
      ];
      for (const [name, bounds] of boxes) {
        expect(imageRect.left, `${label} left fits ${name}`).toBeGreaterThanOrEqual(
          bounds.left - 1,
        );
        expect(imageRect.right, `${label} right fits ${name}`).toBeLessThanOrEqual(
          bounds.right + 1,
        );
        expect(imageRect.top, `${label} top fits ${name}`).toBeGreaterThanOrEqual(bounds.top - 1);
        expect(imageRect.bottom, `${label} bottom fits ${name}`).toBeLessThanOrEqual(
          bounds.bottom + 1,
        );
      }
      expect(
        imageRect.height / frameRect.height,
        `${label} fills the frame height`,
      ).toBeGreaterThanOrEqual(0.99);
      expect(
        Math.abs(imageRect.width / imageRect.height - source.height / source.width),
        `${label} visual aspect ratio is inverted relative to the source`,
      ).toBeLessThan(0.02);
      return imageRect;
    };

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('90');
    expect(getComputedStyle(lb.image).rotate).toBe('90deg');
    expect(
      getComputedStyle(lb.image).maxHeight,
      'rotated 90 mobile lightbox image is not height-clamped',
    ).toBe('none');
    const rotated90 = expectRotatedFitsLightbox('rotated mobile lightbox image');
    expect(
      rotated90.height,
      'rotated landscape image is meaningfully taller than the unrotated image',
    ).toBeGreaterThan(preRotation.height * 1.5);
    expectNoHorizontalOverflow();

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('180');
    expect(getComputedStyle(lb.image).rotate).toBe('180deg');
    const rotated180 = lb.image.getBoundingClientRect();
    expect(Math.abs(rotated180.width - preRotation.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(rotated180.height - preRotation.height)).toBeLessThanOrEqual(1);
    expect(rotated180.left).toBeGreaterThanOrEqual(lightboxFrame.getBoundingClientRect().left - 1);
    expect(rotated180.right).toBeLessThanOrEqual(lightboxFrame.getBoundingClientRect().right + 1);
    expectNoHorizontalOverflow();

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('270');
    expect(getComputedStyle(lb.image).rotate).toBe('270deg');
    expect(
      getComputedStyle(lb.image).maxHeight,
      'rotated 270 mobile lightbox image is not height-clamped',
    ).toBe('none');
    expectRotatedFitsLightbox('270-degree mobile lightbox image');
    expectNoHorizontalOverflow();

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('0');
    expectUnrotatedRotation();

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('90');
    await userEvent.click(lb.next);
    await settleLayout();
    expect(lb.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(lb.image.dataset.rotation).toBe('0');
    expectUnrotatedRotation();
    expectNoHorizontalOverflow();

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('90');
    expectVisibleInViewport(lb.image);

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
    });
    expect(lb.image.dataset.rotation, 'closing resets the image rotation').toBe('0');

    await userEvent.click(inline.expand);
    await settleLayout();
    expect(lb.dialog.open, 'lightbox reopens from the inline image on mobile').toBe(true);
    expect(lb.image.dataset.rotation, 'reopening resets the image rotation').toBe('0');
    expectUnrotatedRotation();
    expect(lb.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
    });
  },
};

export const GalleryMobileGestures = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: mobileGlobals,
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expectViewport('mobile');
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'mobile lightbox opens for gesture tests').toBe(true);
    await settleLayout();
    const frame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame');
    if (!frame) {
      throw new Error('Mobile lightbox is missing its frame');
    }
    const frameRect = frame.getBoundingClientRect();
    const cx = frameRect.left + frameRect.width / 2;
    const cy = frameRect.top + frameRect.height / 2;

    expect(
      getComputedStyle(frame).touchAction,
      'mobile lightbox frame captures touch gestures',
    ).toBe('none');
    expect(lb.image.style.scale, 'mobile lightbox opens at inline scale 1').toBe('1');
    expectUnzoomedImage(lb.image, 'fresh mobile lightbox');
    expect(lb.image.dataset.rotation, 'mobile lightbox opens unrotated').toBe('0');
    const baseRect = lb.image.getBoundingClientRect();

    const mouseDblClick = () =>
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        clientX: cx,
        clientY: cy,
      });
    const firstDblClick = mouseDblClick();
    frame.dispatchEvent(firstDblClick);
    expect(firstDblClick.defaultPrevented, 'frame handles mouse double-click zoom').toBe(true);
    expect(parseImageScale(lb.image), 'mouse double-click zooms to 2x').toBeCloseTo(2, 3);
    const mouseZoomedRect = lb.image.getBoundingClientRect();
    expect(
      Math.abs(mouseZoomedRect.width - baseRect.width * 2),
      'mouse double-click doubles the rendered image width',
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(mouseZoomedRect.height - baseRect.height * 2),
      'mouse double-click doubles the rendered image height',
    ).toBeLessThanOrEqual(2);
    frame.dispatchEvent(mouseDblClick());
    expect(parseImageScale(lb.image), 'second mouse double-click restores 1x').toBeCloseTo(1, 3);
    expectUnzoomedImage(lb.image, 'after mouse double-click reset');
    const mouseResetRect = lb.image.getBoundingClientRect();
    expect(Math.abs(mouseResetRect.width - baseRect.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(mouseResetRect.height - baseRect.height)).toBeLessThanOrEqual(1);

    dispatchTouchDoubleTap(frame, cx, cy, 101);
    expect(parseImageScale(lb.image), 'touch double-tap zooms to 2x').toBeCloseTo(2, 3);
    const touchZoomedRect = lb.image.getBoundingClientRect();
    expect(
      Math.abs(touchZoomedRect.width - baseRect.width * 2),
      'touch double-tap doubles the rendered image width',
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(touchZoomedRect.height - baseRect.height * 2),
      'touch double-tap doubles the rendered image height',
    ).toBeLessThanOrEqual(2);
    frame.dispatchEvent(mouseDblClick());
    expect(
      parseImageScale(lb.image),
      'synthesized dblclick right after touch double-tap does not toggle again',
    ).toBeCloseTo(2, 3);
    dispatchTouchDoubleTap(frame, cx, cy, 102);
    expect(parseImageScale(lb.image), 'second touch double-tap restores 1x').toBeCloseTo(1, 3);
    expectUnzoomedImage(lb.image, 'after touch double-tap reset');
    const touchResetRect = lb.image.getBoundingClientRect();
    expect(Math.abs(touchResetRect.width - baseRect.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(touchResetRect.height - baseRect.height)).toBeLessThanOrEqual(1);

    dispatchLightboxPointer(frame, 'pointerdown', 1, cx - 50, cy);
    dispatchLightboxPointer(frame, 'pointerdown', 2, cx + 50, cy);
    dispatchLightboxPointer(frame, 'pointermove', 1, cx - 150, cy);
    dispatchLightboxPointer(frame, 'pointermove', 2, cx + 150, cy);
    expect(parseImageScale(lb.image), 'pinch outward zooms to 3x').toBeCloseTo(3, 2);
    const pinchZoomedRect = lb.image.getBoundingClientRect();
    expect(
      Math.abs(pinchZoomedRect.width - baseRect.width * 3),
      'pinch zoom scales the rendered image width',
    ).toBeLessThanOrEqual(3);
    expect(
      Math.abs(pinchZoomedRect.height - baseRect.height * 3),
      'pinch zoom scales the rendered image height',
    ).toBeLessThanOrEqual(3);

    dispatchLightboxPointer(frame, 'pointermove', 1, cx - 300, cy);
    dispatchLightboxPointer(frame, 'pointermove', 2, cx + 300, cy);
    expect(parseImageScale(lb.image), 'pinch beyond max clamps at 4x').toBeCloseTo(4, 3);
    expect(lb.image.style.scale, 'maximum zoom stores inline scale 4').toBe('4');
    expectImageCoversFrame(lb.image, frame, { x: true, y: true }, 'pinched 4x image');

    dispatchLightboxPointer(frame, 'pointermove', 1, cx - 10, cy);
    dispatchLightboxPointer(frame, 'pointermove', 2, cx + 10, cy);
    expect(parseImageScale(lb.image), 'pinch inward clamps at 1x').toBeCloseTo(1, 3);
    expectUnzoomedImage(lb.image, 'pinched below minimum');
    dispatchLightboxPointer(frame, 'pointerup', 1, cx - 10, cy);
    dispatchLightboxPointer(frame, 'pointerup', 2, cx + 10, cy);
    expect(parseImageScale(lb.image), 'lifting pinch pointers does not toggle zoom').toBeCloseTo(
      1,
      3,
    );

    dispatchLightboxPointer(frame, 'pointerdown', 31, cx, cy);
    dispatchLightboxPointer(frame, 'pointerup', 31, cx, cy);
    dispatchLightboxPointer(frame, 'pointerdown', 32, cx, cy);
    dispatchLightboxPointer(frame, 'pointercancel', 32, cx, cy);
    expect(parseImageScale(lb.image), 'pointercancel does not toggle zoom').toBeCloseTo(1, 3);
    dispatchLightboxPointer(frame, 'pointerdown', 33, cx, cy);
    dispatchLightboxPointer(frame, 'pointerup', 33, cx, cy);
    expect(
      parseImageScale(lb.image),
      'a cancelled tap is not recorded for double-tap detection',
    ).toBeCloseTo(1, 3);

    dispatchTouchDoubleTap(frame, cx, cy, 103);
    expect(parseImageScale(lb.image), 'double-tap zooms before pan tests').toBeCloseTo(2, 3);

    dispatchLightboxPointer(frame, 'pointerdown', 201, cx, cy);
    dispatchLightboxPointer(frame, 'pointermove', 201, cx + 500, cy + 500);
    const panRight = parseImageTranslate(lb.image);
    expect(panRight.x, 'single pointer drag pans the zoomed image').toBeGreaterThan(0);
    expect(
      Number.isFinite(panRight.x) && Number.isFinite(panRight.y),
      'pan translate stays finite',
    ).toBe(true);
    expectImageCoversFrame(lb.image, frame, { x: true }, 'panned zoomed image');
    const panFrameRect = frame.getBoundingClientRect();
    const panRect = lb.image.getBoundingClientRect();
    expect(panRect.top, 'vertical pan clamps to the frame top').toBeGreaterThanOrEqual(
      panFrameRect.top - 1,
    );
    expect(panRect.bottom, 'vertical pan clamps to the frame bottom').toBeLessThanOrEqual(
      panFrameRect.bottom + 1,
    );
    dispatchLightboxPointer(frame, 'pointermove', 201, cx + 1500, cy + 1500);
    const panRightAgain = parseImageTranslate(lb.image);
    expect(
      Math.abs(panRightAgain.x - panRight.x),
      'repeated huge right pans stay at the clamp',
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(panRightAgain.y - panRight.y),
      'repeated huge down pans stay at the clamp',
    ).toBeLessThanOrEqual(1);
    dispatchLightboxPointer(frame, 'pointermove', 201, cx - 1500, cy - 1500);
    const panLeft = parseImageTranslate(lb.image);
    expect(panLeft.x, 'huge left pan moves to the opposite clamp').toBeLessThan(0);
    expect(
      Math.abs(panLeft.x + panRight.x),
      'pan clamps symmetrically around the frame',
    ).toBeLessThanOrEqual(1);
    expectImageCoversFrame(lb.image, frame, { x: true }, 'left-clamped zoomed image');
    dispatchLightboxPointer(frame, 'pointerup', 201, cx - 1500, cy - 1500);

    dispatchTouchDoubleTap(frame, cx, cy, 104);
    expect(
      parseImageScale(lb.image),
      'double-tap returns to 1x before pan reset check',
    ).toBeCloseTo(1, 3);
    expectUnzoomedImage(lb.image, 'reset before 1x pan');
    dispatchLightboxPointer(frame, 'pointerdown', 202, cx, cy);
    dispatchLightboxPointer(frame, 'pointermove', 202, cx + 500, cy + 500);
    dispatchLightboxPointer(frame, 'pointerup', 202, cx + 500, cy + 500);
    expectUnzoomedImage(lb.image, 'pan at 1x stays centered');

    dispatchTouchDoubleTap(frame, cx, cy, 105);
    expect(parseImageScale(lb.image), 'double-tap zooms before rotate/pan test').toBeCloseTo(2, 3);
    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation, 'rotate button turns the zoomed image').toBe('90');
    expect(parseImageScale(lb.image), 'rotation keeps the current zoom').toBeCloseTo(2, 3);
    dispatchLightboxPointer(frame, 'pointerdown', 203, cx, cy);
    dispatchLightboxPointer(frame, 'pointermove', 203, cx + 800, cy + 800);
    const rotatedPan = parseImageTranslate(lb.image);
    expect(rotatedPan.x, 'rotated zoomed image pans horizontally').toBeGreaterThan(0);
    expect(rotatedPan.y, 'rotated zoomed image pans vertically').toBeGreaterThan(0);
    expectImageCoversFrame(lb.image, frame, { x: true, y: true }, 'rotated panned image max');
    dispatchLightboxPointer(frame, 'pointermove', 203, cx - 800, cy - 800);
    const rotatedPanMin = parseImageTranslate(lb.image);
    expect(rotatedPanMin.x, 'rotated pan reaches the left clamp').toBeLessThan(0);
    expect(rotatedPanMin.y, 'rotated pan reaches the top clamp').toBeLessThan(0);
    expectImageCoversFrame(lb.image, frame, { x: true, y: true }, 'rotated panned image min');
    dispatchLightboxPointer(frame, 'pointermove', 203, cx + 800, cy + 800);
    dispatchLightboxPointer(frame, 'pointerup', 203, cx + 800, cy + 800);

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation, 'second rotate keeps the zoomed image turning').toBe('180');
    expect(parseImageScale(lb.image), 'rotation back keeps the current zoom').toBeCloseTo(2, 3);
    const reclampedPan = parseImageTranslate(lb.image);
    const rotatedOverflowX = Math.max(
      0,
      (lb.image.offsetWidth * parseImageScale(lb.image) - frame.clientWidth) / 2,
    );
    const rotatedOverflowY = Math.max(
      0,
      (lb.image.offsetHeight * parseImageScale(lb.image) - frame.clientHeight) / 2,
    );
    expect(
      Number.isFinite(reclampedPan.x) && Number.isFinite(reclampedPan.y),
      'rotation re-clamp keeps pan finite',
    ).toBe(true);
    expect(
      Math.abs(reclampedPan.x),
      'rotation re-clamps horizontal pan within the new overflow',
    ).toBeLessThanOrEqual(rotatedOverflowX + 1);
    expect(
      Math.abs(reclampedPan.y),
      'rotation re-clamps vertical pan within the new overflow',
    ).toBeLessThanOrEqual(rotatedOverflowY + 1);
    expectImageClampedToFrame(lb.image, frame, 're-clamped rotated image');

    await userEvent.click(lb.next);
    await settleLayout();
    expect(lb.counter, 'next advances the lightbox image').toHaveTextContent(
      `2 / ${project.images.length}`,
    );
    expect(lb.image.dataset.rotation, 'changing image resets rotation').toBe('0');
    expect(lb.image.style.scale, 'changing image resets inline scale').toBe('1');
    expectUnzoomedImage(lb.image, 'after changing image');
    const afterNextRect = lb.image.getBoundingClientRect();
    expect(Math.abs(afterNextRect.width - baseRect.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(afterNextRect.height - baseRect.height)).toBeLessThanOrEqual(1);

    dispatchTouchDoubleTap(frame, cx, cy, 106);
    expect(parseImageScale(lb.image), 'double-tap zooms image 2 before close').toBeCloseTo(2, 3);
    dispatchLightboxPointer(frame, 'pointerdown', 204, cx, cy);
    dispatchLightboxPointer(frame, 'pointermove', 204, cx + 800, cy + 800);
    dispatchLightboxPointer(frame, 'pointerup', 204, cx + 800, cy + 800);
    expect(parseImageTranslate(lb.image).x, 'image 2 is panned before closing').toBeGreaterThan(0);
    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
    });
    expect(lb.image.dataset.rotation, 'closing resets rotation').toBe('0');
    expect(lb.image.style.scale, 'closing resets inline scale').toBe('1');
    expectUnzoomedImage(lb.image, 'closed lightbox');

    await userEvent.click(inline.expand);
    await settleLayout();
    expect(lb.dialog.open, 'lightbox reopens for the resize test').toBe(true);
    expect(lb.counter, 'reopened lightbox keeps the synced image').toHaveTextContent(
      `2 / ${project.images.length}`,
    );
    expect(lb.image.dataset.rotation, 'reopening resets rotation').toBe('0');
    expect(lb.image.style.scale, 'reopening resets inline scale').toBe('1');
    expectUnzoomedImage(lb.image, 'reopened lightbox');

    dispatchTouchDoubleTap(frame, cx, cy, 107);
    expect(parseImageScale(lb.image), 'double-tap zooms before resize test').toBeCloseTo(2, 3);
    dispatchLightboxPointer(frame, 'pointerdown', 205, cx, cy);
    dispatchLightboxPointer(frame, 'pointermove', 205, cx + 800, cy + 800);
    dispatchLightboxPointer(frame, 'pointerup', 205, cx + 800, cy + 800);
    const panBeforeResize = parseImageTranslate(lb.image);
    expect(panBeforeResize.x, 'image is panned before resize').toBeGreaterThan(0);
    const originalFlex = frame.style.flex;
    const originalWidth = frame.style.width;
    try {
      frame.style.flex = '0 0 120px';
      frame.style.width = '120px';
      await settleLayout();
      expect(
        () => window.dispatchEvent(new Event('resize')),
        'window resize handler does not throw',
      ).not.toThrow();
      await settleLayout();
      const resizedPan = parseImageTranslate(lb.image);
      expect(Number.isFinite(resizedPan.x), 'resized pan stays finite').toBe(true);
      expect(
        Math.abs(resizedPan.x),
        'resize re-clamps horizontal pan to the smaller frame',
      ).toBeLessThanOrEqual(panBeforeResize.x + 0.5);
      const resizedFrameRect = frame.getBoundingClientRect();
      expect(resizedFrameRect.width, 'frame narrows for resize clamp test').toBeLessThanOrEqual(
        121,
      );
      const resizedRect = lb.image.getBoundingClientRect();
      expect(resizedRect.left, 'resized image covers frame left').toBeLessThanOrEqual(
        resizedFrameRect.left + 1,
      );
      expect(resizedRect.right, 'resized image covers frame right').toBeGreaterThanOrEqual(
        resizedFrameRect.right - 1,
      );
      const expectedOverflowX = Math.max(
        0,
        (lb.image.offsetWidth * parseImageScale(lb.image) - frame.clientWidth) / 2,
      );
      expect(
        Math.abs(resizedPan.x),
        'resized pan does not exceed the new overflow',
      ).toBeLessThanOrEqual(expectedOverflowX + 1);
    } finally {
      frame.style.flex = originalFlex;
      frame.style.width = originalWidth;
      window.dispatchEvent(new Event('resize'));
      await settleLayout();
    }
    expect(parseImageScale(lb.image), 'resize keeps zoom').toBeCloseTo(2, 3);
    expectImageCoversFrame(lb.image, frame, { x: true }, 'image after restoring frame size');
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
    });
  },
};

export const GalleryMobileLandscapePortrait = {
  args: { lang: 'en' as Lang, projects: enProjects },
  globals: { viewport: { value: 'mobileLandscape', isRotated: false } },
  parameters: {
    viewport: {
      options: {
        mobileLandscape: {
          name: 'Mobile landscape',
          styles: { width: '568px', height: '320px' },
        },
      },
    },
  },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    expect(window.innerWidth, 'mobile landscape viewport width').toBe(568);
    expect(window.innerHeight, 'mobile landscape viewport height').toBe(320);
    const project = enProjects.find((entry) => entry.id === 3)!;
    expect(project.imagesFrame, 'Alexandre Martins uses portrait mobile screenshots').toBe(
      'mobile',
    );
    const source = project.images[0]!;
    expect(source.height).toBeGreaterThan(source.width);
    const g = content.en.work.gallery;
    const inline = inlineGallery(project);
    await switchProject(project);
    await settleLayout();

    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'portrait mobile-frame lightbox opens in landscape').toBe(true);
    await settleLayout();
    expectVisibleInViewport(lb.rotate);
    expect(within(lb.dialog).getByRole('button', { name: g.rotate })).toBe(lb.rotate);
    expect(getComputedStyle(lb.image).maxHeight, 'unrotated image keeps its max-height').toBe(
      '100%',
    );
    const preRotation = lb.image.getBoundingClientRect();
    expect(preRotation.height).toBeGreaterThan(preRotation.width);

    await userEvent.click(lb.rotate);
    await settleLayout();
    expect(lb.image.dataset.rotation).toBe('90');
    expect(getComputedStyle(lb.image).rotate).toBe('90deg');
    expect(
      getComputedStyle(lb.image).maxHeight,
      'rotated portrait image in a wide short frame is not height-clamped',
    ).toBe('none');

    const frame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame')!;
    const stage = lb.dialog.querySelector<HTMLElement>('.lightbox-stage')!;
    const frameRect = frame.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const dialogRect = lb.dialog.getBoundingClientRect();
    const imageRect = lb.image.getBoundingClientRect();
    const boxes: [string, DOMRect][] = [
      ['frame', frameRect],
      ['stage', stageRect],
      ['dialog', dialogRect],
    ];
    for (const [name, bounds] of boxes) {
      expect(imageRect.left, `rotated portrait image left fits ${name}`).toBeGreaterThanOrEqual(
        bounds.left - 1,
      );
      expect(imageRect.right, `rotated portrait image right fits ${name}`).toBeLessThanOrEqual(
        bounds.right + 1,
      );
      expect(imageRect.top, `rotated portrait image top fits ${name}`).toBeGreaterThanOrEqual(
        bounds.top - 1,
      );
      expect(imageRect.bottom, `rotated portrait image bottom fits ${name}`).toBeLessThanOrEqual(
        bounds.bottom + 1,
      );
    }
    expect(
      imageRect.height / frameRect.height,
      'rotated portrait image fills the short frame height',
    ).toBeGreaterThanOrEqual(0.99);
    expect(
      Math.abs(imageRect.width / imageRect.height - source.height / source.width),
      'rotated portrait image visual aspect is inverted relative to the source',
    ).toBeLessThan(0.02);
    expect(
      imageRect.width,
      'rotated portrait image becomes a wide landscape image',
    ).toBeGreaterThan(preRotation.width * 1.5);
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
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

export const LightboxEscape = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    const lb = lightboxParts('en');

    await userEvent.click(inline.expand);
    expect(lb.dialog.open, 'inline image opens the lightbox before Escape').toBe(true);
    expect(document.activeElement, 'close button receives focus before Escape').toBe(lb.close);
    expect(document.documentElement).toHaveClass('lightbox-open');
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');

    // Synthetic keydown events do not run native <dialog> Escape default actions,
    // so exercise the same close-request path via requestClose().
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    lb.dialog.dispatchEvent(escape);
    expect(escape.defaultPrevented, 'lightbox keydown handler does not prevent Escape').toBe(false);

    let cancelFired = false;
    lb.dialog.addEventListener(
      'cancel',
      (event) => {
        cancelFired = true;
        expect(event.cancelable, 'native cancel event is cancelable').toBe(true);
      },
      { once: true },
    );
    lb.dialog.requestClose();
    expect(cancelFired, 'native close request fires a cancel event').toBe(true);
    await waitFor(() => {
      expect(lb.dialog.open, 'native cancel closes the lightbox dialog').toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
      expect(document.activeElement, 'focus returns to the inline image after Escape').toBe(
        inline.expand,
      );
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

    const unlinkedInline = inlineGallery(unlinked);
    expectNoInlineHeader(unlinkedInline.panel, unlinked, '01');
    expect(
      within(unlinkedInline.panel).queryByRole('link', { name: new RegExp(t.gallery.visit) }),
    ).toBeNull();
    await userEvent.click(unlinkedInline.expand);
    let lb = lightboxParts('en');
    expect(lb.dialog.open, 'unlinked lightbox opens').toBe(true);
    expect(lb.visit.hidden, 'unlinked lightbox has no visible visit link').toBe(true);
    expect(lb.visit).not.toHaveAttribute('href');
    expect(within(lb.dialog).queryByRole('link', { name: new RegExp(t.gallery.visit) })).toBeNull();
    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
    });

    const linkedInline = inlineGallery(linked);
    expect(linkedInline.row.querySelectorAll('a, [href]')).toHaveLength(0);
    await switchProject(linked);
    expectNoInlineHeader(linkedInline.panel, linked, '03');
    expect(
      within(linkedInline.panel).queryByRole('link', { name: new RegExp(t.gallery.visit) }),
      'linked project keeps its visit link out of the inline panel',
    ).toBeNull();

    await userEvent.click(linkedInline.expand);
    lb = lightboxParts('en');
    expect(lb.dialog.open, 'linked lightbox opens').toBe(true);
    expect(lb.title).toHaveTextContent(linked.title);
    expect(lb.kicker).toHaveTextContent(`${t.label} · 03`);
    expect(lb.kicker.textContent, 'linked lightbox kicker comes from the panel data').toBe(
      linkedInline.panel.dataset.kicker,
    );
    expect(lb.visit.hidden, 'linked lightbox shows its visit link').toBe(false);
    expect(lb.visit).toHaveAttribute('href', 'https://maria-bonita.it/');
    expect(lb.visit).toHaveAttribute('href', linkedInline.panel.dataset.link ?? '');
    expect(lb.visit).toHaveAttribute('target', '_blank');
    expect(lb.visit).toHaveAttribute('rel', 'noopener');
    expect(lb.visit).toHaveTextContent(t.gallery.visit);
    expect(within(lb.dialog).getByRole('link', { name: new RegExp(t.gallery.visit) })).toBe(
      lb.visit,
    );
    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
    });

    const unlinkedAgain = inlineGallery(unlinked);
    await switchProject(unlinked);
    expectNoInlineHeader(unlinkedAgain.panel, unlinked, '01');
    expect(unlinkedAgain.panel, 'switching back clears the panel link').not.toHaveAttribute(
      'data-link',
    );
    await userEvent.click(unlinkedAgain.expand);
    lb = lightboxParts('en');
    expect(lb.dialog.open).toBe(true);
    expect(lb.visit.hidden).toBe(true);
    expect(within(lb.dialog).queryByRole('link', { name: new RegExp(t.gallery.visit) })).toBeNull();
    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.activeElement).toBe(unlinkedAgain.expand);
    });
  },
};

export const GalleryPortuguese = {
  args: { lang: 'pt' as Lang, projects: ptProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = ptProjects.find((entry) => entry.id === 4)!;
    expect(project.title, 'Planenrac Website fixture').toBe('Website Planenrac');
    const linkedInline = inlineGallery(project, 'pt');

    await switchProject(project, 'pt');
    expect(linkedInline.counter).toHaveTextContent(`1 / ${project.images.length}`);
    expect(linkedInline.image).toHaveAttribute('alt', 'Captura de tela de Website Planenrac');
    expect(linkedInline.expand).toHaveAttribute(
      'aria-label',
      'Ampliar captura de Website Planenrac',
    );
    expect(linkedInline.hint).toHaveTextContent('Ampliar ⤢');
    expect(linkedInline.prev).toHaveAttribute('aria-label', 'Imagem anterior');
    expect(linkedInline.next).toHaveAttribute('aria-label', 'Próxima imagem');
    expectNoInlineHeader(linkedInline.panel, project, '06', 'pt');
    expect(
      within(linkedInline.panel).queryByRole('link', { name: /Visitar site/ }),
      'Portuguese inline panel has no visit link',
    ).toBeNull();
    expect(within(linkedInline.panel).getByRole('group', { name: 'Imagens do projeto' })).toBe(
      linkedInline.panel.querySelector('.gallery-thumbs'),
    );
    expect(linkedInline.thumbs.map((thumb) => thumb.getAttribute('aria-label'))).toEqual(
      project.images.map((_, index) => `Imagem ${index + 1}`),
    );
    expect(linkedInline.thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(linkedInline.expand);
    const lb = lightboxParts('pt');
    expect(lb.dialog.open, 'Portuguese lightbox opens').toBe(true);
    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expect(document.activeElement, 'Portuguese close button receives focus').toBe(lb.close);
    expect(lb.close).toHaveAttribute('aria-label', 'Fechar imagem ampliada');
    expect(lb.title).toHaveTextContent(project.title);
    expect(lb.kicker).toHaveTextContent('/trabalhos · 06');
    expect(lb.kicker.textContent, 'Portuguese lightbox kicker comes from the panel data').toBe(
      linkedInline.panel.dataset.kicker,
    );
    expect(lb.prev).toHaveAttribute('aria-label', 'Imagem anterior');
    expect(lb.next).toHaveAttribute('aria-label', 'Próxima imagem');
    expect(within(lb.dialog).getByRole('button', { name: 'Fechar imagem ampliada' })).toBe(
      lb.close,
    );
    expect(within(lb.dialog).getByRole('button', { name: 'Imagem anterior' })).toBe(lb.prev);
    expect(within(lb.dialog).getByRole('button', { name: 'Próxima imagem' })).toBe(lb.next);
    expect(lb.image).toHaveAttribute('alt', 'Captura de tela de Website Planenrac');
    expect(lb.image).toHaveAttribute(
      'src',
      directusAssetUrl(project.images[0]!.id, { width: 1600 }),
    );
    expect(lb.image).toHaveAttribute('width', '1600');
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(project.images[0]!, 1600)));
    expect(
      within(lb.dialog).getByRole('img', { name: 'Captura de tela de Website Planenrac' }),
    ).toBe(lb.image);
    expect(lb.counter).toHaveTextContent(`1 / ${project.images.length}`);
    expect(lb.visit).toHaveAttribute('href', 'https://www.planenrac.com.br');
    expect(lb.visit).toHaveTextContent('Visitar site');
    expect(within(lb.dialog).getByRole('link', { name: /Visitar site/ })).toBe(lb.visit);
    expect(lb.thumbs).toHaveAttribute('aria-label', 'Imagens do projeto');
    const lbThumbs = Array.from(
      lb.thumbs.querySelectorAll<HTMLButtonElement>('[data-lightbox-thumb]'),
    );
    expect(lbThumbs.map((thumb) => thumb.getAttribute('aria-label'))).toEqual(
      project.images.map((_, index) => `Imagem ${index + 1}`),
    );
    expect(lbThumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(lb.next);
    expect(lb.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(lb.image).toHaveAttribute('alt', 'Captura de tela de Website Planenrac');
    expect(lbThumbs[0]).not.toHaveAttribute('aria-current');
    expect(lbThumbs[1]).toHaveAttribute('aria-current', 'true');
    expect(linkedInline.counter).toHaveTextContent(`2 / ${project.images.length}`);
    expect(linkedInline.image).toHaveAttribute('alt', 'Captura de tela de Website Planenrac');

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(linkedInline.expand);
    });
    expect(linkedInline.counter).toHaveTextContent(`2 / ${project.images.length}`);
  },
};

export const GalleryMobileFrame = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    const project = enProjects.find((entry) => entry.id === 3)!;
    expect(project.imagesFrame, 'Alexandre Martins uses mobile screenshots').toBe('mobile');
    const first = project.images[0]!;
    const frameWidth = frameWidthFor(project);
    expect(frameWidth).toBe(MOBILE_FRAME_WIDTH);
    const linkedInline = inlineGallery(project);

    await switchProject(project);
    expect(linkedInline.panel).toHaveClass('is-open');
    expect(linkedInline.image).toHaveAttribute(
      'src',
      directusAssetUrl(first.id, { width: frameWidth }),
    );
    expect(linkedInline.image).toHaveAttribute('width', String(frameWidth));
    expect(linkedInline.image).toHaveAttribute('height', String(scaledHeight(first, frameWidth)));
    expect(linkedInline.image).toHaveAttribute('alt', `Screenshot of ${project.title}`);
    expect(
      linkedInline.image.classList.contains('gallery-image--mobile'),
      'mobile frame class applies in the inline gallery',
    ).toBe(true);
    expect(linkedInline.counter).toHaveTextContent(`1 / ${project.images.length}`);
    const inlineRect = linkedInline.image.getBoundingClientRect();
    expect(inlineRect.height).toBeGreaterThan(inlineRect.width);
    expect(
      Math.abs(inlineRect.height / inlineRect.width - first.height / first.width),
    ).toBeLessThan(0.2);

    await userEvent.click(linkedInline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'mobile-frame lightbox opens').toBe(true);
    await settleLayout();
    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expect(lb.image).toHaveAttribute('src', directusAssetUrl(first.id, { width: frameWidth }));
    expect(lb.image).toHaveAttribute('width', String(frameWidth));
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(first, frameWidth)));
    expect(lb.image).toHaveAttribute('alt', `Screenshot of ${project.title}`);
    expect(
      lb.image.classList.contains('lightbox-image--mobile'),
      'mobile frame class applies in the lightbox',
    ).toBe(true);
    expect(lb.counter).toHaveTextContent(`1 / ${project.images.length}`);
    const lightboxRect = lb.image.getBoundingClientRect();
    expect(lightboxRect.height).toBeGreaterThan(lightboxRect.width);
    expectLightboxImageFillsStage(lb, first, 'mobile-frame lightbox');
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(linkedInline.expand);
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
    const inline = inlineGallery(project);

    expectVisibleInViewport(inline.panel);
    expectVisibleInViewport(inline.row);
    expectVisibleInViewport(inline.expand);
    expectNoHorizontalOverflow();

    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'tablet lightbox opens').toBe(true);
    await settleLayout();

    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    expectVisibleInViewport(lb.close);
    expectVisibleInViewport(lb.prev);
    expectVisibleInViewport(lb.next);
    expectVisibleInViewport(lb.image);
    const rect = lb.dialog.getBoundingClientRect();
    expect(Math.abs(rect.width - (window.innerWidth - 32))).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.height - (window.innerHeight - 32))).toBeLessThanOrEqual(1);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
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
    const inline = inlineGallery(project);

    expectVisibleInViewport(inline.panel);
    const inlineStyle = getComputedStyle(inline.region);
    expect(inlineStyle.backgroundColor, 'dark inline gallery uses --term-bg').toBe(
      'rgb(20, 18, 15)',
    );
    expect(inlineStyle.color, 'dark inline gallery uses the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
    expect(
      getComputedStyle(inline.row).backgroundColor,
      'active row uses the dark accent token',
    ).toBe('rgb(143, 192, 169)');
    expect(getComputedStyle(inline.row).color, 'active row uses the dark accent ink token').toBe(
      'rgb(19, 32, 27)',
    );

    await userEvent.click(inline.expand);
    const lb = lightboxParts('en');
    expect(lb.dialog.open, 'dark-theme lightbox opens').toBe(true);
    await settleLayout();

    expect(screen.getByRole('dialog', { name: project.title })).toBe(lb.dialog);
    const dialogStyle = getComputedStyle(lb.dialog);
    expect(dialogStyle.backgroundColor, 'dark lightbox uses the --term-bg token').toBe(
      'rgb(20, 18, 15)',
    );
    expect(dialogStyle.color, 'dark lightbox uses the dark text token').toBe('rgb(236, 231, 220)');
    expect(getComputedStyle(lb.close).color, 'dark lightbox close control uses dark ink').toBe(
      'rgb(236, 231, 220)',
    );
    expect(lb.counter).toHaveTextContent(`1 / ${project.images.length}`);
    expect(lb.image).toHaveAttribute(
      'src',
      directusAssetUrl(project.images[0]!.id, { width: 1600 }),
    );
    expect(lb.image).toHaveAttribute('width', '1600');
    expect(lb.image).toHaveAttribute('height', String(scaledHeight(project.images[0]!, 1600)));
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expectVisibleInViewport(lb.close);
    expectNoHorizontalOverflow();

    await userEvent.click(lb.close);
    await waitFor(() => {
      expect(lb.dialog.open).toBe(false);
      expect(document.documentElement).not.toHaveClass('lightbox-open');
      expect(document.activeElement).toBe(inline.expand);
    });
  },
};
