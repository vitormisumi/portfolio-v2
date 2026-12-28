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

function overrideImageReadiness(image: HTMLImageElement, naturalWidth: number): () => void {
  const savedComplete = Object.getOwnPropertyDescriptor(image, 'complete');
  const savedNaturalWidth = Object.getOwnPropertyDescriptor(image, 'naturalWidth');
  Object.defineProperty(image, 'complete', {
    configurable: true,
    get: () => true,
  });
  Object.defineProperty(image, 'naturalWidth', {
    configurable: true,
    get: () => naturalWidth,
  });
  return () => {
    if (savedComplete) {
      Object.defineProperty(image, 'complete', savedComplete);
    } else {
      Reflect.deleteProperty(image, 'complete');
    }
    if (savedNaturalWidth) {
      Object.defineProperty(image, 'naturalWidth', savedNaturalWidth);
    } else {
      Reflect.deleteProperty(image, 'naturalWidth');
    }
  };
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

const loadingImageProjects: WorkProject[] = enProjects.map((project) => {
  if (project.id === 9) {
    return {
      ...project,
      images: [
        { id: '00000000-0000-0000-0000-000000000010', width: 4096, height: 2304 },
        { id: '00000000-0000-0000-0000-000000000011', width: 4096, height: 2304 },
        { id: '00000000-0000-0000-0000-000000000012', width: 4096, height: 2304 },
      ],
    };
  }
  if (project.id === 8) {
    return {
      ...project,
      images: [
        { id: '00000000-0000-0000-0000-000000000020', width: 3520, height: 2200 },
        { id: '00000000-0000-0000-0000-000000000021', width: 3520, height: 2200 },
      ],
    };
  }
  return project;
});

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

function reducedMotionSlideRules(): string[] {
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
        if (!selector.includes('.gallery-slide-')) continue;
        const disablesAnimation =
          inner.style.animation === 'none' ||
          inner.style.animationName === 'none' ||
          inner.style.getPropertyValue('animation') === 'none' ||
          /animation:\s*none/.test(inner.cssText);
        if (disablesAnimation) {
          rules.push(inner.cssText);
        }
      }
    }
  }
  return rules;
}

function reducedMotionSkeletonRules(): string[] {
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
        if (!selector.includes('.gallery-skeleton')) continue;
        const disablesAnimation =
          inner.style.animation === 'none' ||
          inner.style.animationName === 'none' ||
          inner.style.getPropertyValue('animation') === 'none' ||
          /animation:\s*none/.test(inner.cssText);
        if (disablesAnimation) {
          rules.push(inner.cssText);
        }
      }
    }
  }
  return rules;
}

function trackEventListeners(target: EventTarget, types: string[]) {
  const active = new Map<string, Set<EventListenerOrEventListenerObject>>();
  for (const type of types) {
    active.set(type, new Set());
  }
  const originalAdd = target.addEventListener;
  const originalRemove = target.removeEventListener;
  const add = (
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ) => {
    if (listener && active.has(type)) {
      active.get(type)!.add(listener);
    }
    (originalAdd as typeof add).call(target, type, listener, options);
  };
  const remove = (
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ) => {
    if (listener && active.has(type)) {
      active.get(type)!.delete(listener);
    }
    (originalRemove as typeof remove).call(target, type, listener, options);
  };
  Object.defineProperty(target, 'addEventListener', {
    value: add,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(target, 'removeEventListener', {
    value: remove,
    configurable: true,
    writable: true,
  });
  return {
    count(type: string) {
      return active.get(type)?.size ?? 0;
    },
    restore() {
      Object.defineProperty(target, 'addEventListener', {
        value: originalAdd,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(target, 'removeEventListener', {
        value: originalRemove,
        configurable: true,
        writable: true,
      });
    },
  };
}

function slideAnimationFor(element: Element, label: string): Animation {
  const animations = element.getAnimations();
  const animation =
    animations.find((entry) => {
      const effect = entry.effect;
      return effect instanceof KeyframeEffect && effect.getKeyframes().length > 0;
    }) ?? animations[0];
  if (!animation) {
    throw new Error(`${label}: expected a running slide animation`);
  }
  return animation;
}

function transformXAt(element: Element, animation: Animation, time: number): number {
  animation.pause();
  animation.currentTime = time;
  const transform = getComputedStyle(element).transform;
  return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
}

function expectSlideOffsets(
  image: Element,
  ghost: Element,
  distance: number,
  direction: 'next' | 'prev',
  label: string,
): void {
  const enter = slideAnimationFor(image, `${label} enter`);
  const exit = slideAnimationFor(ghost, `${label} exit`);
  const duration = Number(enter.effect?.getComputedTiming().duration ?? 280);
  const endTime = Math.max(duration - 0.5, 0);
  const enterStart = transformXAt(image, enter, 0);
  const enterEnd = transformXAt(image, enter, endTime);
  const exitStart = transformXAt(ghost, exit, 0);
  const exitEnd = transformXAt(ghost, exit, endTime);
  const enterDirection = direction === 'next' ? 1 : -1;
  const enterSide = direction === 'next' ? 'right' : 'left';
  const exitSide = direction === 'next' ? 'left' : 'right';
  expect(
    Math.abs(enterStart - enterDirection * distance),
    `${label}: real image enters from the ${enterSide}`,
  ).toBeLessThanOrEqual(1.5);
  expect(Math.abs(enterEnd), `${label}: real image settles at rest`).toBeLessThanOrEqual(1.5);
  expect(Math.abs(exitStart), `${label}: ghost starts from rest`).toBeLessThanOrEqual(1.5);
  expect(
    Math.abs(exitEnd + enterDirection * distance),
    `${label}: ghost exits to the ${exitSide}`,
  ).toBeLessThanOrEqual(1.5);
  enter.currentTime = 0;
  enter.play();
  exit.currentTime = 0;
  exit.play();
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
    document.head.querySelectorAll('link[data-gallery-preload]').forEach((link) => link.remove());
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

export const GallerySlide = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    const frame = inline.panel.querySelector<HTMLElement>('.gallery-frame');
    const next = inline.next;
    const prev = inline.prev;
    if (!frame) {
      throw new Error('Inline gallery is missing its slide frame');
    }
    if (!next || !prev) {
      throw new Error('Inline gallery is missing its navigation buttons');
    }
    const count = project.images.length;
    const [firstImage, secondImage, thirdImage] = project.images;
    const frameWidth = frameWidthFor(project);

    const expectImageSrc = (image: ProjectImage, label: string) => {
      expect(inline.image, label).toHaveAttribute(
        'src',
        directusAssetUrl(image.id, { width: frameWidth }),
      );
    };

    const expectSlideIdle = async () => {
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
        expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');
      });
      expect(
        getComputedStyle(frame).overflow,
        'frame clipping is restored after the slide',
      ).not.toBe('hidden');
    };

    const expectSlideStart = (
      direction: 'next' | 'prev',
      previousSrc: string,
      previousRect: DOMRect,
      label: string,
    ) => {
      const frameRect = frame.getBoundingClientRect();
      const distance = Number.parseFloat(frame.style.getPropertyValue('--gallery-slide-distance'));
      expect(frame, `${label}: frame clips during the slide`).toHaveClass('is-sliding');
      expect(getComputedStyle(frame).position, `${label}: frame is positioned`).toBe('relative');
      expect(getComputedStyle(frame).overflow, `${label}: frame clips overflow`).toBe('hidden');
      expect(Number.isFinite(distance), `${label}: slide distance is set`).toBe(true);
      expect(
        Math.abs(distance - frameRect.width),
        `${label}: slide distance matches the frame width`,
      ).toBeLessThanOrEqual(1);

      const ghosts = Array.from(frame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'));
      expect(ghosts, `${label}: exactly one ghost exists`).toHaveLength(1);
      const ghost = ghosts[0]!;
      expect(ghost.parentElement, `${label}: ghost sits inside the frame`).toBe(frame);
      expect(ghost.tagName, `${label}: ghost is an image`).toBe('IMG');
      expect(ghost, `${label}: ghost is hidden from assistive tech`).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      expect(ghost.getAttribute('alt'), `${label}: ghost has an empty alt`).toBe('');
      expect(getComputedStyle(ghost).pointerEvents, `${label}: ghost ignores pointer input`).toBe(
        'none',
      );
      expect(ghost, `${label}: ghost shows the previous image`).toHaveAttribute('src', previousSrc);

      const ghostStyle = getComputedStyle(ghost);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.left) - (previousRect.left - frameRect.left)),
        `${label}: ghost left matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.top) - (previousRect.top - frameRect.top)),
        `${label}: ghost top matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.width) - previousRect.width),
        `${label}: ghost width matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.height) - previousRect.height),
        `${label}: ghost height matches the previous image rect`,
      ).toBeLessThanOrEqual(1);

      const enterClass = `gallery-slide-enter-${direction}`;
      const exitClass = `gallery-slide-exit-${direction}`;
      expect(inline.image, `${label}: real image has the enter class`).toHaveClass(enterClass);
      expect(ghost, `${label}: ghost has the exit class`).toHaveClass(exitClass);
      const enterStyle = getComputedStyle(inline.image);
      expect(enterStyle.animationName, `${label}: enter animation`).toBe(
        `gallery-slide-in-${direction}`,
      );
      expect(enterStyle.animationDuration, `${label}: slide duration`).toBe('0.28s');
      expect(enterStyle.animationTimingFunction, `${label}: slide easing`).toMatch(
        /cubic-bezier\(0\.22,\s*0\.8,\s*0\.25,\s*1\)/,
      );
      expect(getComputedStyle(ghost).animationName, `${label}: exit animation`).toBe(
        `gallery-slide-out-${direction}`,
      );
      expectSlideOffsets(inline.image, ghost, distance, direction, label);
    };

    const restoreImageReadiness = overrideImageReadiness(inline.image, frameWidth);
    try {
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'gallery starts on the first image');
      expect(frame, 'frame is not clipping before a slide').not.toHaveClass('is-sliding');
      expect(getComputedStyle(frame).overflow, 'frame overflow is visible before a slide').not.toBe(
        'hidden',
      );

      let previousRect = inline.image.getBoundingClientRect();
      let previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(next);
      expect(inline.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(secondImage!, 'next advances to the second image');
      expect(inline.thumbs[1]).toHaveAttribute('aria-current', 'true');
      expectSlideStart('next', previousSrc, previousRect, 'next');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(prev);
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'prev returns to the first image');
      expectSlideStart('prev', previousSrc, previousRect, 'prev');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(prev);
      expect(inline.counter).toHaveTextContent(`${count} / ${count}`);
      expectImageSrc(thirdImage!, 'prev from the first image wraps to the last');
      expectSlideStart('prev', previousSrc, previousRect, 'prev wrap');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(next);
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'next from the last image wraps to the first');
      expectSlideStart('next', previousSrc, previousRect, 'next wrap');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(inline.thumbs[0]!);
      expect(
        inline.counter,
        'clicking the active thumbnail keeps the current image',
      ).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'same-index thumbnail click keeps the first image');
      expect(inline.image.getAttribute('src')).toBe(previousSrc);
      expect(frame, 'same-index thumbnail click does not clip the frame').not.toHaveClass(
        'is-sliding',
      );
      expect(
        frame.querySelectorAll('.gallery-slide-ghost'),
        'same-index thumbnail click creates no ghost',
      ).toHaveLength(0);
      expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
      expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');
      expect(getComputedStyle(inline.image).animationName).not.toContain('gallery-slide');
      expect(frame.style.getPropertyValue('--gallery-slide-distance')).toBe('');

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(inline.thumbs[1]!);
      expect(inline.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(secondImage!, 'thumbnail selects the second image');
      expect(inline.thumbs[1]).toHaveAttribute('aria-current', 'true');
      expectSlideStart('next', previousSrc, previousRect, 'thumbnail forward');
      await expectSlideIdle();

      await userEvent.click(inline.thumbs[1]!);
      expect(
        inline.counter,
        'clicking the active second thumbnail keeps the image',
      ).toHaveTextContent(`2 / ${count}`);
      expect(frame, 'active second thumbnail click does not slide').not.toHaveClass('is-sliding');
      expect(
        frame.querySelectorAll('.gallery-slide-ghost'),
        'active second thumbnail click creates no ghost',
      ).toHaveLength(0);
      expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
      expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(inline.thumbs[0]!);
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'backward thumbnail selects the first image');
      expect(inline.thumbs[0]).toHaveAttribute('aria-current', 'true');
      expectSlideStart('prev', previousSrc, previousRect, 'thumbnail backward');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(inline.thumbs[2]!);
      expect(inline.counter).toHaveTextContent(`3 / ${count}`);
      expectImageSrc(thirdImage!, 'multi-step thumbnail selects the third image');
      expect(inline.thumbs[2]).toHaveAttribute('aria-current', 'true');
      expectSlideStart('next', previousSrc, previousRect, 'thumbnail multi-step forward');
      await expectSlideIdle();

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      await userEvent.click(inline.thumbs[1]!);
      expect(inline.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(secondImage!, 'thumbnail returns to the second image');
      expectSlideStart('prev', previousSrc, previousRect, 'thumbnail backward to second');
      await expectSlideIdle();

      next.click();
      expect(inline.counter).toHaveTextContent(`3 / ${count}`);
      expectImageSrc(thirdImage!, 'rapid click 1 advances to the third image');
      expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(1);
      expect(frame.querySelector<HTMLImageElement>('.gallery-slide-ghost')).toHaveAttribute(
        'src',
        directusAssetUrl(secondImage!.id, { width: frameWidth }),
      );

      next.click();
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'rapid click 2 wraps to the first image');
      let rapidGhosts = Array.from(
        frame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'),
      );
      expect(rapidGhosts, 'rapid navigation leaves a single ghost').toHaveLength(1);
      expect(rapidGhosts[0]).toHaveAttribute(
        'src',
        directusAssetUrl(thirdImage!.id, { width: frameWidth }),
      );
      expect(inline.image).toHaveClass('gallery-slide-enter-next');

      prev.click();
      expect(inline.counter).toHaveTextContent(`${count} / ${count}`);
      expectImageSrc(thirdImage!, 'rapid click 3 returns to the third image');
      rapidGhosts = Array.from(frame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'));
      expect(rapidGhosts, 'rapid navigation never stacks ghosts').toHaveLength(1);
      expect(rapidGhosts[0]).toHaveAttribute(
        'src',
        directusAssetUrl(firstImage!.id, { width: frameWidth }),
      );
      expect(inline.image).toHaveClass('gallery-slide-enter-prev');
      expect(frame).toHaveClass('is-sliding');
      await expectSlideIdle();
      expect(inline.counter).toHaveTextContent(`${count} / ${count}`);
      expectImageSrc(thirdImage!, 'rapid navigation settles on the expected image');
      expect(inline.thumbs[2]).toHaveAttribute('aria-current', 'true');

      previousRect = inline.image.getBoundingClientRect();
      previousSrc = inline.image.getAttribute('src')!;
      inline.thumbs[0]!.click();
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(firstImage!, 'multi-step backward thumbnail resets before reduced motion');
      expectSlideStart('prev', previousSrc, previousRect, 'thumbnail multi-step backward');
      await expectSlideIdle();

      const reducedRuleText = reducedMotionSlideRules().join('\n');
      expect(
        reducedRuleText,
        'stylesheet disables slide animations under reduced motion',
      ).toContain('.gallery-slide-');
      const probe = document.createElement('style');
      probe.dataset.reducedMotionProbe = 'true';
      probe.textContent = reducedRuleText;
      document.head.append(probe);
      const originalMatchMedia = window.matchMedia;
      try {
        inline.image.classList.add('gallery-slide-enter-next');
        void inline.image.offsetWidth;
        expect(
          getComputedStyle(inline.image).animationName,
          'reduced-motion rules disable the slide animation',
        ).toBe('none');
        inline.image.classList.remove('gallery-slide-enter-next');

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

        const srcBefore = inline.image.getAttribute('src');
        await userEvent.click(next);
        expect(inline.counter, 'reduced motion still advances').toHaveTextContent(`2 / ${count}`);
        expectImageSrc(secondImage!, 'reduced motion swaps the image instantly');
        expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
        expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');
        expect(frame, 'reduced motion leaves the frame unclipped').not.toHaveClass('is-sliding');
        expect(
          frame.querySelectorAll('.gallery-slide-ghost'),
          'reduced motion creates no ghost',
        ).toHaveLength(0);
        expect(frame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
        expect(getComputedStyle(inline.image).animationName).not.toContain('gallery-slide');
        await nextFrame();
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(srcBefore).not.toBe(inline.image.getAttribute('src'));
      } finally {
        probe.remove();
        window.matchMedia = originalMatchMedia;
      }

      expectNoHorizontalOverflow();
    } finally {
      restoreImageReadiness();
    }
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

export const LightboxSlide = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    const lb = lightboxParts('en');
    const inlineFrame = inline.panel.querySelector<HTMLElement>('.gallery-frame');
    const lightboxFrame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame');
    if (!inlineFrame || !lightboxFrame) {
      throw new Error('Work gallery is missing a slide frame');
    }
    const count = project.images.length;
    const [firstImage, secondImage, thirdImage] = project.images;
    if (!firstImage || !secondImage || !thirdImage) {
      throw new Error('LightboxSlide fixture needs three images');
    }
    const frameWidth = frameWidthFor(project);

    const expectImageSrc = (image: HTMLImageElement, source: ProjectImage, label: string) => {
      expect(image, label).toHaveAttribute(
        'src',
        directusAssetUrl(source.id, { width: frameWidth }),
      );
    };

    const expectInlineSynced = (index: number, label: string) => {
      const source = project.images[index]!;
      expect(inline.counter, `${label}: inline counter updates immediately`).toHaveTextContent(
        `${index + 1} / ${count}`,
      );
      expectImageSrc(inline.image, source, `${label}: inline image updates immediately`);
      expect(inline.thumbs[index], `${label}: inline current thumbnail follows`).toHaveAttribute(
        'aria-current',
        'true',
      );
      inline.thumbs.forEach((thumb, thumbIndex) => {
        if (thumbIndex !== index) {
          expect(
            thumb,
            `${label}: inline thumbnail ${thumbIndex + 1} no longer current`,
          ).not.toHaveAttribute('aria-current');
        }
      });
      expect(inlineFrame, `${label}: inline frame does not clip`).not.toHaveClass('is-sliding');
      expect(
        inlineFrame.querySelectorAll('.gallery-slide-ghost'),
        `${label}: inline creates no ghost`,
      ).toHaveLength(0);
      expect(inline.image, `${label}: inline image keeps no enter class`).not.toHaveClass(
        'gallery-slide-enter-next',
      );
      expect(inline.image, `${label}: inline image keeps no prev enter class`).not.toHaveClass(
        'gallery-slide-enter-prev',
      );
      expect(
        getComputedStyle(inline.image).animationName,
        `${label}: inline image gets no slide animation`,
      ).not.toContain('gallery-slide');
      expect(inlineFrame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
      expect(
        getComputedStyle(inlineFrame).overflow,
        `${label}: inline frame overflow is not clipped`,
      ).not.toBe('hidden');
    };

    const expectLightboxIdle = async () => {
      await waitFor(() => {
        expect(lightboxFrame).not.toHaveClass('is-sliding');
        expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
        expect(lb.image).not.toHaveClass('gallery-slide-enter-prev');
      });
      expect(
        getComputedStyle(lightboxFrame).overflow,
        'lightbox frame clipping is restored after the slide',
      ).not.toBe('hidden');
    };

    const expectLightboxSlide = (
      direction: 'next' | 'prev',
      previousSrc: string,
      previousRect: DOMRect,
      label: string,
    ) => {
      const frameRect = lightboxFrame.getBoundingClientRect();
      const distance = Number.parseFloat(
        lightboxFrame.style.getPropertyValue('--gallery-slide-distance'),
      );
      expect(lightboxFrame, `${label}: lightbox frame clips during the slide`).toHaveClass(
        'is-sliding',
      );
      expect(
        getComputedStyle(lightboxFrame).position,
        `${label}: lightbox frame is positioned`,
      ).toBe('relative');
      expect(
        getComputedStyle(lightboxFrame).overflow,
        `${label}: lightbox frame clips overflow`,
      ).toBe('hidden');
      expect(Number.isFinite(distance), `${label}: lightbox slide distance is set`).toBe(true);
      expect(
        Math.abs(distance - frameRect.width),
        `${label}: lightbox slide distance matches the frame width`,
      ).toBeLessThanOrEqual(1);

      const ghosts = Array.from(
        lightboxFrame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'),
      );
      expect(ghosts, `${label}: exactly one lightbox ghost exists`).toHaveLength(1);
      const ghost = ghosts[0]!;
      expect(ghost.parentElement, `${label}: lightbox ghost sits inside the frame`).toBe(
        lightboxFrame,
      );
      expect(ghost.tagName, `${label}: lightbox ghost is an image`).toBe('IMG');
      expect(ghost, `${label}: lightbox ghost is hidden from assistive tech`).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      expect(ghost.getAttribute('alt'), `${label}: lightbox ghost has an empty alt`).toBe('');
      expect(
        getComputedStyle(ghost).pointerEvents,
        `${label}: lightbox ghost ignores pointer input`,
      ).toBe('none');
      expect(ghost, `${label}: lightbox ghost shows the previous image`).toHaveAttribute(
        'src',
        previousSrc,
      );

      const ghostStyle = getComputedStyle(ghost);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.left) - (previousRect.left - frameRect.left)),
        `${label}: lightbox ghost left matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.top) - (previousRect.top - frameRect.top)),
        `${label}: lightbox ghost top matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.width) - previousRect.width),
        `${label}: lightbox ghost width matches the previous image rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.height) - previousRect.height),
        `${label}: lightbox ghost height matches the previous image rect`,
      ).toBeLessThanOrEqual(1);

      expect(lb.image, `${label}: lightbox image has the enter class`).toHaveClass(
        `gallery-slide-enter-${direction}`,
      );
      expect(ghost, `${label}: lightbox ghost has the exit class`).toHaveClass(
        `gallery-slide-exit-${direction}`,
      );
      const enterStyle = getComputedStyle(lb.image);
      expect(enterStyle.animationName, `${label}: lightbox enter animation`).toBe(
        `gallery-slide-in-${direction}`,
      );
      expect(enterStyle.animationDuration, `${label}: lightbox slide duration`).toBe('0.28s');
      expect(getComputedStyle(ghost).animationName, `${label}: lightbox exit animation`).toBe(
        `gallery-slide-out-${direction}`,
      );
      expectSlideOffsets(lb.image, ghost, distance, direction, label);
    };

    const restoreInlineReadiness = overrideImageReadiness(inline.image, frameWidth);
    const restoreLightboxReadiness = overrideImageReadiness(lb.image, frameWidth);
    try {
      expect(lb.dialog.open, 'lightbox starts closed').toBe(false);
      expect(inline.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(inline.image, firstImage, 'inline starts on the first image');

      await userEvent.click(inline.expand);
      expect(lb.dialog.open, 'inline image opens the lightbox').toBe(true);
      expect(lb.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(lb.image, firstImage, 'lightbox starts on the first image');
      expect(lightboxFrame).not.toHaveClass('is-sliding');
      expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);

      let previousRect = lb.image.getBoundingClientRect();
      let previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lb.next);
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(lb.image, secondImage, 'lightbox next button advances');
      expectInlineSynced(1, 'lightbox next button');
      expect(
        lb.thumbs.querySelector('[data-lightbox-thumb="1"]'),
        'lightbox current thumbnail follows next',
      ).toHaveAttribute('aria-current', 'true');
      expectLightboxSlide('next', previousSrc, previousRect, 'lightbox next button');
      await expectLightboxIdle();
      expectInlineSynced(1, 'lightbox next button settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lb.prev);
      expect(lb.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(lb.image, firstImage, 'lightbox prev button returns');
      expectInlineSynced(0, 'lightbox prev button');
      expectLightboxSlide('prev', previousSrc, previousRect, 'lightbox prev button');
      await expectLightboxIdle();
      expectInlineSynced(0, 'lightbox prev button settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.keyboard('{ArrowRight}');
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(lb.image, secondImage, 'ArrowRight advances the lightbox');
      expectInlineSynced(1, 'lightbox ArrowRight');
      expectLightboxSlide('next', previousSrc, previousRect, 'lightbox ArrowRight');
      await expectLightboxIdle();
      expectInlineSynced(1, 'lightbox ArrowRight settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.keyboard('{ArrowLeft}');
      expect(lb.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(lb.image, firstImage, 'ArrowLeft returns the lightbox');
      expectInlineSynced(0, 'lightbox ArrowLeft');
      expectLightboxSlide('prev', previousSrc, previousRect, 'lightbox ArrowLeft');
      await expectLightboxIdle();
      expectInlineSynced(0, 'lightbox ArrowLeft settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lb.prev);
      expect(lb.counter, 'lightbox prev wraps to the last image').toHaveTextContent(
        `${count} / ${count}`,
      );
      expectImageSrc(lb.image, thirdImage, 'lightbox prev wrap shows the last image');
      expectInlineSynced(count - 1, 'lightbox prev wrap');
      expectLightboxSlide('prev', previousSrc, previousRect, 'lightbox prev wrap');
      await expectLightboxIdle();
      expectInlineSynced(count - 1, 'lightbox prev wrap settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lb.next);
      expect(lb.counter, 'lightbox next wraps to the first image').toHaveTextContent(
        `1 / ${count}`,
      );
      expectImageSrc(lb.image, firstImage, 'lightbox next wrap shows the first image');
      expectInlineSynced(0, 'lightbox next wrap');
      expectLightboxSlide('next', previousSrc, previousRect, 'lightbox next wrap');
      await expectLightboxIdle();
      expectInlineSynced(0, 'lightbox next wrap settled');

      const lbThumbs = Array.from(
        lb.thumbs.querySelectorAll<HTMLButtonElement>('[data-lightbox-thumb]'),
      );
      expect(lbThumbs).toHaveLength(count);

      await userEvent.click(lbThumbs[0]!);
      expect(
        lb.counter,
        'clicking the active lightbox thumbnail keeps the current image',
      ).toHaveTextContent(`1 / ${count}`);
      expect(lightboxFrame, 'active lightbox thumbnail click does not slide').not.toHaveClass(
        'is-sliding',
      );
      expect(
        lightboxFrame.querySelectorAll('.gallery-slide-ghost'),
        'active lightbox thumbnail click creates no ghost',
      ).toHaveLength(0);
      expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
      expect(lb.image).not.toHaveClass('gallery-slide-enter-prev');
      expect(lightboxFrame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
      expect(getComputedStyle(lightboxFrame).overflow).not.toBe('hidden');
      expectInlineSynced(0, 'lightbox same-index thumbnail');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lbThumbs[1]!);
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(lb.image, secondImage, 'lightbox thumbnail selects the second image');
      expect(lbThumbs[1]).toHaveAttribute('aria-current', 'true');
      expect(lbThumbs[0]).not.toHaveAttribute('aria-current');
      expectInlineSynced(1, 'lightbox thumbnail forward');
      expectLightboxSlide('next', previousSrc, previousRect, 'lightbox thumbnail forward');
      await expectLightboxIdle();
      expectInlineSynced(1, 'lightbox thumbnail forward settled');

      await userEvent.click(lbThumbs[1]!);
      expect(
        lb.counter,
        'clicking the active second lightbox thumbnail keeps the image',
      ).toHaveTextContent(`2 / ${count}`);
      expect(
        lightboxFrame,
        'active second lightbox thumbnail click does not slide',
      ).not.toHaveClass('is-sliding');
      expect(
        lightboxFrame.querySelectorAll('.gallery-slide-ghost'),
        'active second lightbox thumbnail click creates no ghost',
      ).toHaveLength(0);
      expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
      expect(lb.image).not.toHaveClass('gallery-slide-enter-prev');
      expectInlineSynced(1, 'lightbox same-index second thumbnail');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lbThumbs[0]!);
      expect(lb.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(lb.image, firstImage, 'lightbox thumbnail selects the first image');
      expect(lbThumbs[0]).toHaveAttribute('aria-current', 'true');
      expectInlineSynced(0, 'lightbox thumbnail backward');
      expectLightboxSlide('prev', previousSrc, previousRect, 'lightbox thumbnail backward');
      await expectLightboxIdle();
      expectInlineSynced(0, 'lightbox thumbnail backward settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lbThumbs[2]!);
      expect(lb.counter).toHaveTextContent(`3 / ${count}`);
      expectImageSrc(lb.image, thirdImage, 'lightbox multi-step thumbnail selects the third image');
      expect(lbThumbs[2]).toHaveAttribute('aria-current', 'true');
      expectInlineSynced(2, 'lightbox thumbnail multi-step forward');
      expectLightboxSlide(
        'next',
        previousSrc,
        previousRect,
        'lightbox thumbnail multi-step forward',
      );
      await expectLightboxIdle();
      expectInlineSynced(2, 'lightbox thumbnail multi-step forward settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lbThumbs[0]!);
      expect(lb.counter).toHaveTextContent(`1 / ${count}`);
      expectImageSrc(lb.image, firstImage, 'lightbox multi-step thumbnail selects the first image');
      expect(lbThumbs[0]).toHaveAttribute('aria-current', 'true');
      expectInlineSynced(0, 'lightbox thumbnail multi-step backward');
      expectLightboxSlide(
        'prev',
        previousSrc,
        previousRect,
        'lightbox thumbnail multi-step backward',
      );
      await expectLightboxIdle();
      expectInlineSynced(0, 'lightbox thumbnail multi-step backward settled');

      previousRect = lb.image.getBoundingClientRect();
      previousSrc = lb.image.getAttribute('src')!;
      await userEvent.click(lbThumbs[1]!);
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);
      expectImageSrc(lb.image, secondImage, 'lightbox thumbnail returns to the second image');
      expectInlineSynced(1, 'lightbox thumbnail return forward');
      expectLightboxSlide('next', previousSrc, previousRect, 'lightbox thumbnail return forward');
      await expectLightboxIdle();
      expectInlineSynced(1, 'lightbox thumbnail return forward settled');

      lb.next.click();
      expect(lb.counter).toHaveTextContent(`3 / ${count}`);
      expectImageSrc(lb.image, thirdImage, 'rapid lightbox click 1 advances to the third image');
      expectInlineSynced(2, 'rapid lightbox click 1');
      expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(1);
      expect(lightboxFrame.querySelector<HTMLImageElement>('.gallery-slide-ghost')).toHaveAttribute(
        'src',
        directusAssetUrl(secondImage.id, { width: frameWidth }),
      );

      lb.next.click();
      expect(lb.counter, 'rapid lightbox click 2 wraps to the first image').toHaveTextContent(
        `1 / ${count}`,
      );
      expectImageSrc(lb.image, firstImage, 'rapid lightbox click 2 wraps');
      expectInlineSynced(0, 'rapid lightbox click 2');
      let rapidGhosts = Array.from(
        lightboxFrame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'),
      );
      expect(rapidGhosts, 'rapid lightbox navigation leaves a single ghost').toHaveLength(1);
      expect(rapidGhosts[0]).toHaveAttribute(
        'src',
        directusAssetUrl(thirdImage.id, { width: frameWidth }),
      );
      expect(lb.image).toHaveClass('gallery-slide-enter-next');

      lb.prev.click();
      expect(lb.counter, 'rapid lightbox click 3 returns to the third image').toHaveTextContent(
        `${count} / ${count}`,
      );
      expectImageSrc(lb.image, thirdImage, 'rapid lightbox click 3 returns');
      expectInlineSynced(count - 1, 'rapid lightbox click 3');
      rapidGhosts = Array.from(
        lightboxFrame.querySelectorAll<HTMLImageElement>('.gallery-slide-ghost'),
      );
      expect(rapidGhosts, 'rapid lightbox navigation never stacks ghosts').toHaveLength(1);
      expect(rapidGhosts[0]).toHaveAttribute(
        'src',
        directusAssetUrl(firstImage.id, { width: frameWidth }),
      );
      expect(lb.image).toHaveClass('gallery-slide-enter-prev');
      expect(lightboxFrame).toHaveClass('is-sliding');
      await expectLightboxIdle();
      expect(lb.counter).toHaveTextContent(`${count} / ${count}`);
      expectImageSrc(
        lb.image,
        thirdImage,
        'rapid lightbox navigation settles on the expected image',
      );
      expect(lb.thumbs.querySelector('[data-lightbox-thumb="2"]')).toHaveAttribute(
        'aria-current',
        'true',
      );
      expectInlineSynced(count - 1, 'rapid lightbox navigation settled');

      previousSrc = lb.image.getAttribute('src')!;
      lb.next.click();
      expect(lb.counter, 'mid-slide close advances to the first image').toHaveTextContent(
        `1 / ${count}`,
      );
      expectImageSrc(lb.image, firstImage, 'mid-slide close shows the first image');
      expect(lightboxFrame, 'mid-slide close starts a lightbox slide').toHaveClass('is-sliding');
      expect(lightboxFrame.querySelector('.gallery-slide-ghost')).not.toBeNull();
      expect(lightboxFrame.querySelector('.gallery-slide-ghost')).toHaveAttribute(
        'src',
        previousSrc,
      );
      lb.close.click();
      await waitFor(() => {
        expect(lb.dialog.open, 'close button closes the lightbox mid-slide').toBe(false);
        expect(lightboxFrame, 'mid-slide close removes frame clipping').not.toHaveClass(
          'is-sliding',
        );
        expect(
          lightboxFrame.querySelectorAll('.gallery-slide-ghost'),
          'mid-slide close removes the ghost',
        ).toHaveLength(0);
        expect(lb.image, 'mid-slide close removes enter classes').not.toHaveClass(
          'gallery-slide-enter-next',
        );
        expect(lb.image, 'mid-slide close removes prev enter classes').not.toHaveClass(
          'gallery-slide-enter-prev',
        );
        expect(
          lightboxFrame.style.getPropertyValue('--gallery-slide-distance'),
          'mid-slide close clears slide distance',
        ).toBe('');
        expect(
          getComputedStyle(lightboxFrame).overflow,
          'mid-slide close restores frame overflow',
        ).not.toBe('hidden');
        expect(document.documentElement).not.toHaveClass('lightbox-open');
        expect(document.activeElement).toBe(inline.expand);
      });
      expectInlineSynced(0, 'mid-slide close');

      const inlineNext = inline.next;
      if (!inlineNext) {
        throw new Error('Inline gallery is missing its next button');
      }
      inlineNext.click();
      expect(inline.counter, 'inline navigation before opening advances').toHaveTextContent(
        `2 / ${count}`,
      );
      expectImageSrc(
        inline.image,
        secondImage,
        'inline navigation before opening shows the second image',
      );
      expect(inlineFrame, 'inline slide is in flight before opening the lightbox').toHaveClass(
        'is-sliding',
      );
      expect(inlineFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(1);
      inline.expand.click();
      expect(lb.dialog.open, 'opening the lightbox during an inline slide opens it').toBe(true);
      expect(lightboxFrame, 'opening the lightbox leaves its own frame unclipped').not.toHaveClass(
        'is-sliding',
      );
      expect(inlineFrame, 'opening the lightbox finishes the inline slide').not.toHaveClass(
        'is-sliding',
      );
      expect(
        inlineFrame.querySelectorAll('.gallery-slide-ghost'),
        'opening the lightbox removes the inline ghost',
      ).toHaveLength(0);
      expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
      expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');
      expect(
        getComputedStyle(inlineFrame).overflow,
        'opening the lightbox restores inline frame overflow',
      ).not.toBe('hidden');
      expect(inlineFrame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
      expect(lb.counter, 'lightbox opens on the synced inline image').toHaveTextContent(
        `2 / ${count}`,
      );
      expectImageSrc(lb.image, secondImage, 'lightbox opens with the second image');
      expectInlineSynced(1, 'lightbox opened during inline slide');
      lb.close.click();
      await waitFor(() => {
        expect(lb.dialog.open).toBe(false);
        expect(document.activeElement).toBe(inline.expand);
      });

      await userEvent.click(inline.expand);
      expect(lb.dialog.open, 'lightbox reopens for reduced-motion navigation').toBe(true);
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);

      const reducedRuleText = reducedMotionSlideRules().join('\n');
      for (const selector of [
        '.gallery-slide-enter-next',
        '.gallery-slide-enter-prev',
        '.gallery-slide-exit-next',
        '.gallery-slide-exit-prev',
        '.gallery-slide-ghost',
      ]) {
        expect(reducedRuleText, `stylesheet defines reduced-motion rule for ${selector}`).toContain(
          selector,
        );
      }

      const probe = document.createElement('style');
      probe.dataset.reducedMotionProbe = 'true';
      probe.textContent = reducedRuleText;
      document.head.append(probe);
      const originalMatchMedia = window.matchMedia;
      try {
        lb.image.classList.add('gallery-slide-enter-next');
        void lb.image.offsetWidth;
        expect(
          getComputedStyle(lb.image).animationName,
          'reduced-motion rules disable the lightbox slide animation',
        ).toBe('none');
        lb.image.classList.remove('gallery-slide-enter-next');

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

        const srcBefore = lb.image.getAttribute('src');
        await userEvent.click(lb.next);
        expect(lb.counter, 'reduced motion still advances the lightbox').toHaveTextContent(
          `${count} / ${count}`,
        );
        expectImageSrc(lb.image, thirdImage, 'reduced motion swaps the lightbox image instantly');
        expectInlineSynced(count - 1, 'reduced motion lightbox navigation');
        expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
        expect(lb.image).not.toHaveClass('gallery-slide-enter-prev');
        expect(lightboxFrame, 'reduced motion leaves the lightbox frame unclipped').not.toHaveClass(
          'is-sliding',
        );
        expect(
          lightboxFrame.querySelectorAll('.gallery-slide-ghost'),
          'reduced motion creates no lightbox ghost',
        ).toHaveLength(0);
        expect(lightboxFrame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
        expect(getComputedStyle(lb.image).animationName).not.toContain('gallery-slide');
        await nextFrame();
        expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(srcBefore).not.toBe(lb.image.getAttribute('src'));
      } finally {
        probe.remove();
        window.matchMedia = originalMatchMedia;
      }

      expectNoHorizontalOverflow();
    } finally {
      restoreLightboxReadiness();
      restoreInlineReadiness();
      if (lb.dialog.open) {
        lb.dialog.close();
      }
    }
  },
};

export const GalleryLoading = {
  args: { lang: 'en' as Lang, projects: loadingImageProjects },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    const project = loadingImageProjects[0]!;
    const inline = inlineGallery(project);
    const frame = inline.panel.querySelector<HTMLElement>('.gallery-frame');
    const lb = lightboxParts('en');
    const lightboxFrame = lb.dialog.querySelector<HTMLElement>('.lightbox-frame');
    if (!frame || !lightboxFrame) {
      throw new Error('Work gallery is missing a slide frame');
    }
    if (!inline.next || !inline.prev) {
      throw new Error('Loading gallery fixture needs inline navigation');
    }
    const count = project.images.length;
    const [firstImage, secondImage, thirdImage] = project.images;
    if (!firstImage || !secondImage || !thirdImage) {
      throw new Error('Loading gallery fixture needs three images');
    }
    const frameWidth = frameWidthFor(project);

    const realErrorBlocker = (event: Event) => {
      if (!event.isTrusted) return;
      if (event.target instanceof HTMLImageElement && event.target.closest('[data-work]')) {
        event.stopPropagation();
      }
    };
    window.addEventListener('error', realErrorBlocker, true);
    const inlineListeners = trackEventListeners(inline.image, ['load', 'error']);
    const lightboxListeners = trackEventListeners(lb.image, ['load', 'error']);
    const resizeListeners = trackEventListeners(window, ['resize']);
    const resizeBaseline = resizeListeners.count('resize');

    const expectSrc = (image: HTMLImageElement, source: ProjectImage, label: string) => {
      expect(image, label).toHaveAttribute(
        'src',
        directusAssetUrl(source.id, { width: frameWidth }),
      );
    };

    const skeletonsIn = (targetFrame: HTMLElement) =>
      Array.from(targetFrame.querySelectorAll<HTMLElement>('.gallery-skeleton'));

    const expectSkeletonMatchesImage = (
      targetFrame: HTMLElement,
      image: HTMLImageElement,
      label: string,
    ) => {
      const skeletons = skeletonsIn(targetFrame);
      expect(skeletons, `${label}: exactly one skeleton exists`).toHaveLength(1);
      const skeleton = skeletons[0]!;
      expect(skeleton.parentElement, `${label}: skeleton sits inside the frame`).toBe(targetFrame);
      expect(skeleton, `${label}: skeleton is hidden from assistive tech`).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      expect(
        getComputedStyle(skeleton).pointerEvents,
        `${label}: skeleton ignores pointer input`,
      ).toBe('none');
      expect(getComputedStyle(skeleton).position, `${label}: skeleton is positioned`).toBe(
        'absolute',
      );
      const imageRect = image.getBoundingClientRect();
      const skeletonRect = skeleton.getBoundingClientRect();
      expect(
        Math.abs(skeletonRect.left - imageRect.left),
        `${label}: skeleton left matches the image box`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(skeletonRect.top - imageRect.top),
        `${label}: skeleton top matches the image box`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(skeletonRect.width - imageRect.width),
        `${label}: skeleton width matches the image box`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(skeletonRect.height - imageRect.height),
        `${label}: skeleton height matches the image box`,
      ).toBeLessThanOrEqual(1);
      expect(
        getComputedStyle(skeleton).backgroundColor,
        `${label}: skeleton uses the panel token`,
      ).toBe(getComputedStyle(image).backgroundColor);
      expect(
        getComputedStyle(skeleton).borderTopColor,
        `${label}: skeleton uses the line token`,
      ).toBe(getComputedStyle(image).borderTopColor);
      expect(targetFrame, `${label}: frame is busy while loading`).toHaveAttribute(
        'aria-busy',
        'true',
      );
      expect(targetFrame, `${label}: frame positions the skeleton`).toHaveClass('is-loading');
      expect(image, `${label}: live image is hidden while loading`).toHaveClass('is-loading');
      expect(getComputedStyle(image).opacity, `${label}: live image opacity is zero`).toBe('0');
      return skeleton;
    };

    const expectLoadingCleared = (
      targetFrame: HTMLElement,
      image: HTMLImageElement,
      label: string,
    ) => {
      expect(skeletonsIn(targetFrame), `${label}: skeleton is removed`).toHaveLength(0);
      expect(targetFrame, `${label}: frame is no longer busy`).not.toHaveAttribute('aria-busy');
      expect(targetFrame, `${label}: frame loading class is removed`).not.toHaveClass('is-loading');
      expect(image, `${label}: image loading class is removed`).not.toHaveClass('is-loading');
      expect(getComputedStyle(image).opacity, `${label}: image is revealed`).toBe('1');
    };

    const expectGhost = (
      targetFrame: HTMLElement,
      source: { kind: 'image'; src: string } | { kind: 'skeleton' },
      previousRect: DOMRect,
      direction: 'next' | 'prev',
      label: string,
    ) => {
      const ghosts = Array.from(targetFrame.querySelectorAll<HTMLElement>('.gallery-slide-ghost'));
      expect(ghosts, `${label}: exactly one ghost exists`).toHaveLength(1);
      const ghost = ghosts[0]!;
      expect(ghost.parentElement, `${label}: ghost sits inside the frame`).toBe(targetFrame);
      expect(ghost, `${label}: ghost is hidden from assistive tech`).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      expect(getComputedStyle(ghost).pointerEvents, `${label}: ghost ignores pointer input`).toBe(
        'none',
      );
      if (source.kind === 'image') {
        expect(ghost.tagName, `${label}: ghost is the previous image`).toBe('IMG');
        expect(ghost, `${label}: ghost shows the previous image`).toHaveAttribute(
          'src',
          source.src,
        );
        expect(ghost.getAttribute('alt'), `${label}: image ghost has empty alt`).toBe('');
      } else {
        expect(ghost.tagName, `${label}: skeleton ghost is not the hidden image`).not.toBe('IMG');
        expect(ghost, `${label}: ghost keeps skeleton styling`).toHaveClass(
          'gallery-skeleton-ghost',
        );
        expect(ghost, `${label}: ghost is not an active skeleton`).not.toHaveClass(
          'gallery-skeleton',
        );
      }
      expect(ghost, `${label}: ghost exits in the right direction`).toHaveClass(
        `gallery-slide-exit-${direction}`,
      );
      expect(getComputedStyle(ghost).animationName, `${label}: ghost exit animation`).toBe(
        `gallery-slide-out-${direction}`,
      );
      const frameRect = targetFrame.getBoundingClientRect();
      const ghostStyle = getComputedStyle(ghost);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.left) - (previousRect.left - frameRect.left)),
        `${label}: ghost left matches the previous rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.top) - (previousRect.top - frameRect.top)),
        `${label}: ghost top matches the previous rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.width) - previousRect.width),
        `${label}: ghost width matches the previous rect`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(Number.parseFloat(ghostStyle.height) - previousRect.height),
        `${label}: ghost height matches the previous rect`,
      ).toBeLessThanOrEqual(1);
      return ghost;
    };

    const expectDirectionalEnter = (
      targetFrame: HTMLElement,
      skeleton: HTMLElement,
      ghost: HTMLElement,
      image: HTMLImageElement,
      direction: 'next' | 'prev',
      label: string,
    ) => {
      const distance = Number.parseFloat(
        targetFrame.style.getPropertyValue('--gallery-slide-distance'),
      );
      expect(targetFrame, `${label}: frame clips during the slide`).toHaveClass('is-sliding');
      expect(Number.isFinite(distance), `${label}: slide distance is set`).toBe(true);
      expect(skeleton, `${label}: skeleton has the enter class`).toHaveClass(
        `gallery-slide-enter-${direction}`,
      );
      expect(image, `${label}: image shares the enter class`).toHaveClass(
        `gallery-slide-enter-${direction}`,
      );
      const skeletonStyle = getComputedStyle(skeleton);
      expect(skeletonStyle.animationName, `${label}: skeleton enter animation`).toBe(
        `gallery-slide-in-${direction}`,
      );
      expect(skeletonStyle.animationDuration, `${label}: skeleton slide duration`).toBe('0.28s');
      expect(skeletonStyle.animationTimingFunction, `${label}: skeleton slide easing`).toMatch(
        /cubic-bezier\(0\.22,\s*0\.8,\s*0\.25,\s*1\)/,
      );
      expect(getComputedStyle(image).animationName, `${label}: image enter animation`).toBe(
        `gallery-slide-in-${direction}`,
      );
      expectSlideOffsets(skeleton, ghost, distance, direction, label);
    };

    const expectNoSlide = (targetFrame: HTMLElement, image: HTMLImageElement, label: string) => {
      expect(targetFrame, `${label}: frame is not sliding`).not.toHaveClass('is-sliding');
      expect(
        targetFrame.querySelectorAll('.gallery-slide-ghost'),
        `${label}: no ghost exists`,
      ).toHaveLength(0);
      expect(targetFrame.style.getPropertyValue('--gallery-slide-distance')).toBe('');
      expect(image, `${label}: image has no enter-next class`).not.toHaveClass(
        'gallery-slide-enter-next',
      );
      expect(image, `${label}: image has no enter-prev class`).not.toHaveClass(
        'gallery-slide-enter-prev',
      );
      expect(getComputedStyle(image).animationName).not.toContain('gallery-slide');
    };

    try {
      expect(skeletonsIn(frame), 'initial server-rendered image has no skeleton').toHaveLength(0);
      expect(frame, 'initial frame is not busy').not.toHaveAttribute('aria-busy');
      expect(inline.image, 'initial image is not hidden').not.toHaveClass('is-loading');
      expect(getComputedStyle(inline.image).opacity).not.toBe('0');

      const firstSrc = inline.image.getAttribute('src')!;
      const firstRect = inline.image.getBoundingClientRect();
      inline.next.click();
      expect(inline.counter, 'inline next advances immediately').toHaveTextContent(`2 / ${count}`);
      expectSrc(inline.image, secondImage, 'inline next target');
      expect(inline.thumbs[1]).toHaveAttribute('aria-current', 'true');
      let skeleton = expectSkeletonMatchesImage(frame, inline.image, 'inline next');
      let ghost = expectGhost(
        frame,
        { kind: 'image', src: firstSrc },
        firstRect,
        'next',
        'inline next',
      );
      expectDirectionalEnter(frame, skeleton, ghost, inline.image, 'next', 'inline next');
      expect(inlineListeners.count('load'), 'inline next attaches one load listener').toBe(1);
      expect(inlineListeners.count('error'), 'inline next attaches one error listener').toBe(1);
      expect(resizeListeners.count('resize'), 'inline next attaches a resize listener').toBe(
        resizeBaseline + 1,
      );

      inline.image.style.width = '320px';
      window.dispatchEvent(new Event('resize'));
      const resizedSkeletonRect = skeleton.getBoundingClientRect();
      const resizedImageRect = inline.image.getBoundingClientRect();
      expect(
        Math.abs(resizedSkeletonRect.width - resizedImageRect.width),
        'skeleton refreshes its width on resize',
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(resizedSkeletonRect.height - resizedImageRect.height),
        'skeleton refreshes its height on resize',
      ).toBeLessThanOrEqual(1);
      inline.image.style.removeProperty('width');
      window.dispatchEvent(new Event('resize'));

      inline.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(frame, inline.image, 'inline next load');
      expect(frame, 'slide is still running when load resolves').toHaveClass('is-sliding');
      expect(ghost.isConnected, 'ghost remains until the slide ends').toBe(true);
      expect(inline.image, 'image keeps the shared enter animation').toHaveClass(
        'gallery-slide-enter-next',
      );
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(inline.image).not.toHaveClass('gallery-slide-enter-next');
      });
      expect(getComputedStyle(inline.image).opacity, 'image stays revealed after the slide').toBe(
        '1',
      );

      const secondSrc = inline.image.getAttribute('src')!;
      const secondRect = inline.image.getBoundingClientRect();
      inline.thumbs[0]!.click();
      expect(inline.counter, 'thumbnail selects the first image').toHaveTextContent(`1 / ${count}`);
      expectSrc(inline.image, firstImage, 'thumbnail target');
      skeleton = expectSkeletonMatchesImage(frame, inline.image, 'thumbnail prev');
      ghost = expectGhost(
        frame,
        { kind: 'image', src: secondSrc },
        secondRect,
        'prev',
        'thumbnail prev',
      );
      expectDirectionalEnter(frame, skeleton, ghost, inline.image, 'prev', 'thumbnail prev');
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(inline.image).not.toHaveClass('gallery-slide-enter-prev');
      });
      expect(skeletonsIn(frame), 'skeleton remains after the slide ends').toHaveLength(1);
      expect(frame, 'frame stays busy after the slide ends').toHaveAttribute('aria-busy', 'true');
      expect(frame, 'frame keeps loading positioning after the slide').toHaveClass('is-loading');
      expect(inline.image, 'image stays hidden after the slide ends').toHaveClass('is-loading');
      expect(getComputedStyle(inline.image).opacity, 'hidden image stays transparent').toBe('0');
      expect(getComputedStyle(skeletonsIn(frame)[0]!).animationName).not.toContain('gallery-slide');
      inline.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(frame, inline.image, 'thumbnail load after slide');
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      expect(inline.image, 'image reveals centered without an enter class').not.toHaveClass(
        'gallery-slide-enter-prev',
      );

      inline.next.click();
      expect(inline.counter).toHaveTextContent(`2 / ${count}`);
      expectSkeletonMatchesImage(frame, inline.image, 'loading before opening lightbox');
      inline.expand.click();
      expect(lb.dialog.open, 'lightbox opens while the inline image is loading').toBe(true);
      expectLoadingCleared(frame, inline.image, 'opening lightbox clears inline loading');
      expect(lb.counter, 'lightbox opens on the synced image').toHaveTextContent(`2 / ${count}`);
      expectSrc(lb.image, secondImage, 'lightbox opened image');
      expect(skeletonsIn(lightboxFrame), 'opening lightbox adds no skeleton').toHaveLength(0);
      expect(lightboxFrame, 'opening lightbox does not mark the frame busy').not.toHaveAttribute(
        'aria-busy',
      );
      expect(lb.image, 'opening lightbox does not hide the image').not.toHaveClass('is-loading');
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      lb.close.click();
      await waitFor(() => {
        expect(lb.dialog.open).toBe(false);
        expect(document.documentElement).not.toHaveClass('lightbox-open');
      });

      inline.expand.click();
      expect(lb.dialog.open, 'lightbox reopens for navigation').toBe(true);
      expect(lb.counter).toHaveTextContent(`2 / ${count}`);
      const lbFirstSrc = lb.image.getAttribute('src')!;
      const lbFirstRect = lb.image.getBoundingClientRect();
      lb.next.click();
      expect(lb.counter, 'lightbox next advances').toHaveTextContent(`3 / ${count}`);
      expectSrc(lb.image, thirdImage, 'lightbox next target');
      expect(inline.counter, 'inline sync advances').toHaveTextContent(`3 / ${count}`);
      expectSrc(inline.image, thirdImage, 'inline sync target');
      const lbSkeleton = expectSkeletonMatchesImage(lightboxFrame, lb.image, 'lightbox next');
      const lbGhost = expectGhost(
        lightboxFrame,
        { kind: 'image', src: lbFirstSrc },
        lbFirstRect,
        'next',
        'lightbox next',
      );
      expectDirectionalEnter(lightboxFrame, lbSkeleton, lbGhost, lb.image, 'next', 'lightbox next');
      const inlineSkeleton = expectSkeletonMatchesImage(frame, inline.image, 'inline sync');
      expectNoSlide(frame, inline.image, 'inline sync');
      expect(inlineSkeleton, 'inline sync skeleton is static').not.toHaveClass(
        'gallery-slide-enter-next',
      );
      expect(getComputedStyle(inlineSkeleton).animationName).not.toContain('gallery-slide');
      expect(
        frame.querySelectorAll('.gallery-slide-ghost'),
        'inline sync creates no ghost',
      ).toHaveLength(0);
      expect(inlineListeners.count('load'), 'both surfaces listen for load').toBe(1);
      expect(lightboxListeners.count('load'), 'lightbox listens for load').toBe(1);
      expect(resizeListeners.count('resize'), 'both surfaces listen for resize').toBe(
        resizeBaseline + 2,
      );

      lb.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(lightboxFrame, lb.image, 'lightbox load');
      expect(lightboxFrame, 'lightbox slide still runs when load resolves').toHaveClass(
        'is-sliding',
      );
      expect(lb.image, 'lightbox image keeps shared enter animation').toHaveClass(
        'gallery-slide-enter-next',
      );
      expect(lightboxListeners.count('load')).toBe(0);
      expect(lightboxListeners.count('error')).toBe(0);
      expect(skeletonsIn(frame), 'inline remains loading until its own load').toHaveLength(1);
      expect(inlineListeners.count('load')).toBe(1);
      inline.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(frame, inline.image, 'inline sync load');
      expectNoSlide(frame, inline.image, 'inline sync load');
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      await waitFor(() => {
        expect(lightboxFrame).not.toHaveClass('is-sliding');
        expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
      });
      expect(getComputedStyle(lb.image).opacity).toBe('1');

      lb.next.click();
      expect(lb.counter, 'lightbox next wraps to the first image').toHaveTextContent(
        `1 / ${count}`,
      );
      expectSrc(lb.image, firstImage, 'lightbox wrap target');
      expectSkeletonMatchesImage(lightboxFrame, lb.image, 'lightbox close mid-load');
      expectSkeletonMatchesImage(frame, inline.image, 'inline close mid-load');
      expect(lightboxListeners.count('load')).toBe(1);
      expect(inlineListeners.count('load')).toBe(1);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline + 2);
      const lbSkeletonRef = skeletonsIn(lightboxFrame)[0]!;
      const inlineSkeletonRef = skeletonsIn(frame)[0]!;
      lb.close.click();
      await waitFor(() => {
        expect(lb.dialog.open).toBe(false);
        expect(document.documentElement).not.toHaveClass('lightbox-open');
        expect(lightboxFrame).not.toHaveClass('is-sliding');
      });
      expectLoadingCleared(lightboxFrame, lb.image, 'lightbox close cleanup');
      expectLoadingCleared(frame, inline.image, 'inline close cleanup');
      expect(lbSkeletonRef.isConnected, 'lightbox close removes its skeleton').toBe(false);
      expect(inlineSkeletonRef.isConnected, 'lightbox close removes inline skeleton').toBe(false);
      expect(lightboxListeners.count('load')).toBe(0);
      expect(lightboxListeners.count('error')).toBe(0);
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);

      const skeletonRuleText = reducedMotionSkeletonRules().join('\n');
      expect(
        skeletonRuleText,
        'stylesheet disables skeleton animation under reduced motion',
      ).toContain('.gallery-skeleton');
      const probe = document.createElement('style');
      probe.dataset.reducedMotionProbe = 'true';
      probe.textContent = skeletonRuleText;
      document.head.append(probe);
      const originalMatchMedia = window.matchMedia;
      try {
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

        inline.next.click();
        expect(inline.counter, 'reduced motion advances immediately').toHaveTextContent(
          `2 / ${count}`,
        );
        expectSrc(inline.image, secondImage, 'reduced motion target');
        const reducedSkeleton = expectSkeletonMatchesImage(frame, inline.image, 'reduced motion');
        expectNoSlide(frame, inline.image, 'reduced motion');
        expect(reducedSkeleton, 'reduced motion skeleton has no enter class').not.toHaveClass(
          'gallery-slide-enter-next',
        );
        expect(
          getComputedStyle(reducedSkeleton).animationName,
          'reduced motion skeleton has no slide animation',
        ).not.toContain('gallery-slide');
        expect(
          getComputedStyle(reducedSkeleton, '::before').animationName,
          'reduced motion skeleton shimmer is disabled',
        ).toBe('none');
        inline.image.dispatchEvent(new Event('load'));
        expectLoadingCleared(frame, inline.image, 'reduced motion load');
        expectNoSlide(frame, inline.image, 'reduced motion after load');
        expect(inlineListeners.count('load')).toBe(0);
        expect(inlineListeners.count('error')).toBe(0);
        expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      } finally {
        probe.remove();
        window.matchMedia = originalMatchMedia;
      }

      const staleSrc = inline.image.getAttribute('src')!;
      inline.next.click();
      expect(inline.counter).toHaveTextContent(`3 / ${count}`);
      expectSrc(inline.image, thirdImage, 'rapid navigation first target');
      const firstSkeleton = skeletonsIn(frame)[0]!;
      expect(firstSkeleton, 'rapid navigation first skeleton exists').toBeDefined();
      expect(inlineListeners.count('load'), 'rapid navigation first load listener').toBe(1);
      inline.next.click();
      expect(inline.counter, 'rapid navigation wraps to the first image').toHaveTextContent(
        `1 / ${count}`,
      );
      expectSrc(inline.image, firstImage, 'rapid navigation second target');
      expect(firstSkeleton.isConnected, 'rapid navigation removes the old skeleton').toBe(false);
      expect(skeletonsIn(frame), 'rapid navigation leaves one active skeleton').toHaveLength(1);
      const secondSkeleton = skeletonsIn(frame)[0]!;
      expect(secondSkeleton).not.toBe(firstSkeleton);
      expect(secondSkeleton, 'new skeleton enters next').toHaveClass('gallery-slide-enter-next');
      const rapidGhosts = Array.from(frame.querySelectorAll<HTMLElement>('.gallery-slide-ghost'));
      expect(rapidGhosts, 'rapid navigation leaves one ghost').toHaveLength(1);
      const rapidGhost = rapidGhosts[0]!;
      expect(rapidGhost, 'rapid navigation clones the skeleton as ghost').toHaveClass(
        'gallery-skeleton-ghost',
      );
      expect(rapidGhost.tagName, 'rapid navigation ghost is not the hidden image').not.toBe('IMG');
      expect(rapidGhost).toHaveClass('gallery-slide-exit-next');
      expect(getComputedStyle(rapidGhost).animationName).toBe('gallery-slide-out-next');
      expect(
        inlineListeners.count('load'),
        'rapid navigation cancels the stale load listener',
      ).toBe(1);
      expect(
        inlineListeners.count('error'),
        'rapid navigation cancels the stale error listener',
      ).toBe(1);
      expect(
        resizeListeners.count('resize'),
        'rapid navigation cancels the stale resize listener',
      ).toBe(resizeBaseline + 1);
      inline.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(frame, inline.image, 'rapid navigation load');
      expectSrc(inline.image, firstImage, 'load reveals the current target');
      expect(
        inline.image.getAttribute('src'),
        'stale load does not reveal the previous target',
      ).not.toBe(staleSrc);
      expect(inlineListeners.count('load')).toBe(0);
      expect(inlineListeners.count('error')).toBe(0);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline);
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
      });

      inline.next.click();
      expect(inline.counter).toHaveTextContent(`2 / ${count}`);
      expectSkeletonMatchesImage(frame, inline.image, 'error navigation');
      expect(inlineListeners.count('load')).toBe(1);
      expect(inlineListeners.count('error')).toBe(1);
      inline.image.dispatchEvent(new Event('error'));
      expect(skeletonsIn(frame), 'error keeps a static placeholder skeleton').toHaveLength(1);
      const errorSkeleton = skeletonsIn(frame)[0]!;
      expect(errorSkeleton, 'error skeleton is marked as failed').toHaveClass('is-error');
      expect(frame, 'error clears aria-busy').not.toHaveAttribute('aria-busy');
      expect(frame, 'error frame keeps skeleton positioning').toHaveClass('is-loading');
      expect(inline.image, 'error keeps the live image hidden').toHaveClass('is-loading');
      expect(getComputedStyle(inline.image).opacity, 'error does not flash the old bitmap').toBe(
        '0',
      );
      expect(inlineListeners.count('load'), 'error removes the stale load listener').toBe(0);
      expect(inlineListeners.count('error'), 'error removes the stale error listener').toBe(0);
      expect(
        resizeListeners.count('resize'),
        'error keeps the resize listener for the placeholder',
      ).toBe(resizeBaseline + 1);
      inline.image.dispatchEvent(new Event('load'));
      expect(skeletonsIn(frame), 'stale load after error keeps the placeholder').toHaveLength(1);
      expect(inline.image, 'stale load after error keeps the image hidden').toHaveClass(
        'is-loading',
      );
      expect(getComputedStyle(inline.image).opacity).toBe('0');
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
      });
      expect(skeletonsIn(frame), 'error placeholder persists after the slide').toHaveLength(1);
      expect(frame).not.toHaveAttribute('aria-busy');
      inline.image.style.width = '320px';
      window.dispatchEvent(new Event('resize'));
      const resizedErrorRect = errorSkeleton.getBoundingClientRect();
      const resizedErrorImageRect = inline.image.getBoundingClientRect();
      expect(
        Math.abs(resizedErrorRect.width - resizedErrorImageRect.width),
        'error placeholder refreshes its width on resize',
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(resizedErrorRect.height - resizedErrorImageRect.height),
        'error placeholder refreshes its height on resize',
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(resizedErrorRect.left - resizedErrorImageRect.left),
        'error placeholder refreshes its left position on resize',
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(resizedErrorRect.top - resizedErrorImageRect.top),
        'error placeholder refreshes its top position on resize',
      ).toBeLessThanOrEqual(1);
      inline.image.style.removeProperty('width');
      window.dispatchEvent(new Event('resize'));

      inline.next.click();
      expect(inline.counter).toHaveTextContent(`3 / ${count}`);
      expect(errorSkeleton.isConnected, 'new navigation replaces the error placeholder').toBe(
        false,
      );
      expect(skeletonsIn(frame), 'new navigation after error leaves one skeleton').toHaveLength(1);
      expect(inlineListeners.count('load')).toBe(1);
      expect(inlineListeners.count('error')).toBe(1);
      inline.image.dispatchEvent(new Event('load'));
      expectLoadingCleared(frame, inline.image, 'load after error placeholder');
      await waitFor(() => {
        expect(frame).not.toHaveClass('is-sliding');
        expect(frame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
      });

      inline.next.click();
      expect(inline.counter, 'loading navigation wraps before project switch').toHaveTextContent(
        `1 / ${count}`,
      );
      expectSkeletonMatchesImage(frame, inline.image, 'loading before project switch');
      expect(inlineListeners.count('load')).toBe(1);
      expect(resizeListeners.count('resize')).toBe(resizeBaseline + 1);
      const switchSkeleton = skeletonsIn(frame)[0]!;
      const secondProject = loadingImageProjects[1]!;
      const second = inlineGallery(secondProject);
      second.row.scrollIntoView({ block: 'center', behavior: 'instant' });
      second.row.click();
      expect(second.row, 'project switch activates the target row').toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(second.panel, 'project switch opens the target panel').toHaveClass('is-open');
      expect(switchSkeleton.isConnected, 'project switch removes the previous skeleton').toBe(
        false,
      );
      expectLoadingCleared(frame, inline.image, 'project switch previous panel');
      expect(inlineListeners.count('load'), 'project switch removes the load listener').toBe(0);
      expect(inlineListeners.count('error'), 'project switch removes the error listener').toBe(0);
      expect(resizeListeners.count('resize'), 'project switch removes the resize listener').toBe(
        resizeBaseline,
      );
      const secondFrame = second.panel.querySelector<HTMLElement>('.gallery-frame');
      expect(secondFrame, 'project switch target has a frame').not.toBeNull();
      expect(skeletonsIn(secondFrame!), 'project switch adds no skeleton').toHaveLength(0);
      expect(second.image, 'project switch does not hide the target image').not.toHaveClass(
        'is-loading',
      );
      expect(getComputedStyle(second.image).opacity).not.toBe('0');
      await waitForTransitionEnd(inline.section);
      expectNoHorizontalOverflow();
    } finally {
      if (lb.dialog.open) {
        lb.dialog.close();
      }
      inline.image.style.removeProperty('width');
      inlineListeners.restore();
      lightboxListeners.restore();
      resizeListeners.restore();
      window.removeEventListener('error', realErrorBlocker, true);
    }
  },
};

export const GalleryPrefetch = {
  args: { lang: 'en' as Lang, projects: enProjects },
  play: async () => {
    await waitForComponentScripts();
    await settleLayout();
    const project = enProjects[0]!;
    const inline = inlineGallery(project);
    const frame = inline.panel.querySelector<HTMLElement>('.gallery-frame');
    if (!frame) {
      throw new Error('GalleryPrefetch story is missing the inline slide frame');
    }
    if (!inline.next || !inline.prev) {
      throw new Error('GalleryPrefetch story needs inline navigation');
    }
    if (project.images.length < 3) {
      throw new Error('GalleryPrefetch story needs at least three images');
    }
    const count = project.images.length;
    const frameWidth = frameWidthFor(project);
    const restores: Array<() => void> = [];

    const overrideReadiness = (image: HTMLImageElement) => {
      const restore = overrideImageReadiness(image, frameWidth);
      restores.push(restore);
      return restore;
    };

    const preloadLinks = () =>
      Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[data-gallery-preload]'));

    const linksFor = (thumb: HTMLButtonElement) => {
      const src = thumb.dataset.fullSrc ?? '';
      return preloadLinks().filter((link) => link.getAttribute('href') === src);
    };

    const expectPreloadFor = (thumb: HTMLButtonElement, expectedCount: number, label: string) => {
      const links = linksFor(thumb);
      expect(links, `${label}: preload links for this target`).toHaveLength(expectedCount);
      if (expectedCount === 0) return;
      const link = links[0]!;
      expect(link.getAttribute('rel'), `${label}: preload rel`).toBe('preload');
      expect(link.getAttribute('as'), `${label}: preload as`).toBe('image');
      expect(link.getAttribute('href'), `${label}: preload href`).toBe(thumb.dataset.fullSrc ?? '');
      const srcset = thumb.dataset.fullSrcset ?? '';
      if (srcset) {
        expect(link.getAttribute('imagesrcset'), `${label}: preload imagesrcset`).toBe(srcset);
      } else {
        expect(link.hasAttribute('imagesrcset'), `${label}: no empty imagesrcset`).toBe(false);
      }
      const sizes = thumb.dataset.fullSizes ?? '';
      if (sizes) {
        expect(link.getAttribute('imagesizes'), `${label}: preload imagesizes`).toBe(sizes);
      } else {
        expect(link.hasAttribute('imagesizes'), `${label}: no empty imagesizes`).toBe(false);
      }
    };

    const hover = (element: Element) => {
      element.dispatchEvent(new Event('pointerenter'));
    };

    try {
      expect(preloadLinks(), 'no preload links exist before any trigger').toHaveLength(0);

      hover(inline.next);
      expect(preloadLinks(), 'inline next hover adds one preload link').toHaveLength(1);
      expectPreloadFor(inline.thumbs[1]!, 1, 'inline next hover');

      hover(inline.next);
      expect(preloadLinks(), 'repeated inline next hover dedupes').toHaveLength(1);

      hover(inline.prev);
      expect(preloadLinks(), 'inline prev hover adds the wrapped target').toHaveLength(2);
      expectPreloadFor(inline.thumbs[2]!, 1, 'inline prev hover wrap');

      hover(inline.prev);
      expect(preloadLinks(), 'repeated inline prev hover dedupes').toHaveLength(2);

      inline.next.focus();
      expect(preloadLinks(), 'focusing next for an existing target dedupes').toHaveLength(2);

      const restoreInlineReady = overrideReadiness(inline.image);
      try {
        inline.next.click();
        expect(inline.counter, 'ready click advances the inline gallery').toHaveTextContent(
          `2 / ${count}`,
        );
        expect(inline.image).toHaveAttribute(
          'src',
          directusAssetUrl(project.images[1]!.id, { width: frameWidth }),
        );
        expect(inline.thumbs[1]).toHaveAttribute('aria-current', 'true');
        expect(
          frame.querySelectorAll('.gallery-skeleton'),
          'ready target takes the slide path with no skeleton',
        ).toHaveLength(0);
        expect(frame, 'ready target does not mark the frame busy').not.toHaveAttribute('aria-busy');
        expect(inline.image, 'ready target is not hidden').not.toHaveClass('is-loading');
        expect(frame, 'ready target still slides normally').toHaveClass('is-sliding');
        expect(
          frame.querySelectorAll('.gallery-slide-ghost'),
          'ready target creates the slide ghost',
        ).toHaveLength(1);
      } finally {
        restoreInlineReady();
      }

      hover(inline.thumbs[0]!);
      expect(preloadLinks(), 'inline thumbnail hover adds its target').toHaveLength(3);
      expectPreloadFor(inline.thumbs[0]!, 1, 'inline thumbnail hover');

      hover(inline.thumbs[1]!);
      expect(preloadLinks(), 'current inline thumbnail hover skips prefetch').toHaveLength(3);

      hover(inline.thumbs[2]!);
      expect(preloadLinks(), 'inline thumbnail hover dedupes existing target').toHaveLength(3);

      inline.thumbs[0]!.focus();
      expect(preloadLinks(), 'focusing a prefetched thumbnail dedupes').toHaveLength(3);

      const focusProject = enProjects.find((entry) => entry.id === 7)!;
      expect(focusProject.images, 'focus fixture project has three images').toHaveLength(3);
      const focused = await switchProject(focusProject);
      if (!focused.next || !focused.prev) {
        throw new Error('GalleryPrefetch focus project needs inline navigation');
      }
      expect(preloadLinks(), 'switching project adds no preload links').toHaveLength(3);
      focused.thumbs.forEach((thumb) => {
        expect(linksFor(thumb), 'switching project does not prefetch its images').toHaveLength(0);
      });

      focused.next.focus();
      expect(preloadLinks(), 'focus on inline next adds its target link').toHaveLength(4);
      expectPreloadFor(focused.thumbs[1]!, 1, 'inline next focus');

      hover(focused.next);
      expect(preloadLinks(), 'hovering the focused inline next dedupes').toHaveLength(4);

      const focusedLb = lightboxParts('en');
      focused.expand.click();
      expect(focusedLb.dialog.open, 'lightbox opens for prefetch checks').toBe(true);
      const lbThumbs = Array.from(
        focusedLb.thumbs.querySelectorAll<HTMLButtonElement>('[data-lightbox-thumb]'),
      );
      expect(lbThumbs, 'lightbox builds its thumbnails').toHaveLength(3);

      hover(focusedLb.next);
      expect(preloadLinks(), 'lightbox next hover dedupes the inline prefetch').toHaveLength(4);
      expectPreloadFor(focused.thumbs[1]!, 1, 'lightbox next hover dedupe');

      focusedLb.prev.focus();
      expect(preloadLinks(), 'lightbox prev focus adds the wrapped target').toHaveLength(5);
      expectPreloadFor(focused.thumbs[2]!, 1, 'lightbox prev focus wrap');

      hover(focusedLb.prev);
      expect(preloadLinks(), 'lightbox prev hover dedupes the focused target').toHaveLength(5);
      expectPreloadFor(focused.thumbs[2]!, 1, 'lightbox prev hover dedupe');

      hover(focusedLb.prev);
      expect(preloadLinks(), 'repeated lightbox prev hover dedupes').toHaveLength(5);

      focusedLb.next.click();
      expect(focusedLb.counter, 'lightbox advances before thumbnail prefetch').toHaveTextContent(
        `2 / ${count}`,
      );

      lbThumbs[0]!.focus();
      expect(preloadLinks(), 'lightbox thumbnail focus adds its target').toHaveLength(6);
      expectPreloadFor(focused.thumbs[0]!, 1, 'lightbox thumbnail focus');

      hover(lbThumbs[0]!);
      expect(preloadLinks(), 'lightbox thumbnail hover dedupes the focused target').toHaveLength(6);
      expectPreloadFor(focused.thumbs[0]!, 1, 'lightbox thumbnail hover dedupe');

      hover(lbThumbs[1]!);
      expect(preloadLinks(), 'current lightbox thumbnail hover skips prefetch').toHaveLength(6);

      hover(lbThumbs[2]!);
      expect(preloadLinks(), 'lightbox thumbnail hover dedupes existing target').toHaveLength(6);

      lbThumbs[2]!.focus();
      expect(preloadLinks(), 'focusing a prefetched lightbox thumbnail dedupes').toHaveLength(6);

      focusedLb.prev.focus();
      expect(preloadLinks(), 'focus on lightbox prev dedupes existing target').toHaveLength(6);

      focusedLb.next.focus();
      expect(preloadLinks(), 'focus on lightbox next dedupes existing target').toHaveLength(6);
    } finally {
      const dialog = document.querySelector<HTMLDialogElement>('dialog[data-work-lightbox]');
      if (dialog?.open) {
        dialog.close();
      }
      for (const restore of restores) {
        restore();
      }
      for (const link of preloadLinks()) {
        link.remove();
      }
    }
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
    const frameWidth = frameWidthFor(project);
    const restores: Array<() => void> = [];
    restores.push(overrideImageReadiness(inline.image, frameWidth));
    restores.push(overrideImageReadiness(lb.image, frameWidth));
    const savedFlexShrink = lb.image.style.flexShrink;
    // A loaded lightbox image keeps its intrinsic-size floor instead of flex-shrinking
    // when rotated fit exceeds the frame width; pin that layout deterministically.
    lb.image.style.flexShrink = '0';
    restores.push(() => {
      if (savedFlexShrink) {
        lb.image.style.flexShrink = savedFlexShrink;
      } else {
        lb.image.style.removeProperty('flex-shrink');
      }
    });
    try {
      const preRotation = lb.image.getBoundingClientRect();
      expect(
        Math.abs(preRotation.width / preRotation.height - source.width / source.height),
      ).toBeLessThan(0.02);
      const expectUnrotatedRotation = () => {
        expect(['none', '0deg']).toContain(getComputedStyle(lb.image).rotate);
        const rect = lb.image.getBoundingClientRect();
        expect(Math.abs(rect.width - preRotation.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(rect.height - preRotation.height)).toBeLessThanOrEqual(1);
        expect(Math.abs(rect.width / rect.height - source.width / source.height)).toBeLessThan(
          0.02,
        );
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
      expect(rotated180.left).toBeGreaterThanOrEqual(
        lightboxFrame.getBoundingClientRect().left - 1,
      );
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
      await waitFor(() => {
        expect(lightboxFrame).not.toHaveClass('is-sliding');
        expect(lightboxFrame.querySelectorAll('.gallery-slide-ghost')).toHaveLength(0);
        expect(lb.image).not.toHaveClass('gallery-slide-enter-next');
        expect(lb.image).not.toHaveClass('gallery-slide-enter-prev');
      });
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
    } finally {
      for (const restore of restores) {
        restore();
      }
    }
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
