import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import Services from './Services.astro';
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

const scriptWaits = new WeakMap<HTMLScriptElement, Promise<void>>();
let scriptObserver: MutationObserver | undefined;

function matchesComponentScript(script: HTMLScriptElement): boolean {
  return script.type === 'module' && script.src.includes('Services.astro');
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
      () => reject(new Error('Services component script failed to load')),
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
  title: 'Components/Services',
  component: Services,
  args: { lang: 'en' as Lang },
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
  args: { lang: 'en' as Lang },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
};

function servicesParts() {
  const t = content.en.services;
  const section = screen.getByRole('region', { name: t.title });
  const heading = screen.getByRole('heading', { level: 2, name: t.title });
  const grid = section.querySelector<HTMLElement>('.services-grid');
  if (!grid) {
    throw new Error('Services is missing its grid');
  }
  const cards = Array.from(section.querySelectorAll<HTMLElement>('.service-card'));
  if (cards.length !== t.items.length) {
    throw new Error('Services cards are missing');
  }
  return { t, section, heading, grid, cards };
}

function serviceCardParts(card: HTMLElement) {
  const icon = card.querySelector<HTMLElement>('.service-icon');
  const link = card.querySelector<HTMLAnchorElement>('.service-link');
  const arrow = card.querySelector<HTMLElement>('.service-link-arrow');
  if (!icon || !link || !arrow) {
    throw new Error('Service card is missing its icon, link or arrow');
  }
  return { icon, link, arrow };
}

function expectNoIconAnimations(card: HTMLElement) {
  for (const animated of card.querySelectorAll<SVGElement>(
    '.icon-dot, .icon-layers .layer, .icon-refresh',
  )) {
    expect(getComputedStyle(animated).animationName, 'inactive card icon does not animate').toBe(
      'none',
    );
  }
}

function arrowOffset(arrow: HTMLElement): number {
  const transform = getComputedStyle(arrow).transform;
  if (transform === 'none') return 0;
  return new DOMMatrixReadOnly(transform).m41;
}

function expectCardPanels(cards: HTMLElement[]) {
  const baseBg = getComputedStyle(cards[0]!).backgroundColor;
  const baseBorder = getComputedStyle(cards[0]!).borderTopColor;
  expect(baseBg, 'base service card uses the light panel token').toBe('rgb(251, 250, 245)');
  expect(baseBorder, 'base service card uses the light line token').toBe('rgb(217, 213, 199)');
  cards.forEach((card, i) => {
    expect(
      getComputedStyle(card).backgroundColor,
      `service card ${i + 1} matches the other panel cards`,
    ).toBe(baseBg);
    expect(
      getComputedStyle(card).borderTopColor,
      `service card ${i + 1} matches the other panel borders`,
    ).toBe(baseBorder);
    expectNoIconAnimations(card);
  });
}

const revealReadyClass = 'is-reveal-ready';
const revealedClass = 'is-revealed';
const revealTransitionProperties = ['background-color', 'border-color', 'transform', 'opacity'];
const revealTransitionDurations = ['0.2s', '0.2s', '1.6s', '1.6s'];

function transitionList(value: string): string[] {
  return value.split(',').map((part) => part.trim());
}

function expectRevealSettled(cards: HTMLElement[]) {
  cards.forEach((card, i) => {
    const style = getComputedStyle(card);
    expect(style.opacity, `service card ${i + 1} reveal opacity settles`).toBe('1');
    expect(style.transform, `service card ${i + 1} reveal transform settles`).toBe('none');
  });
}

async function waitForRevealSettled() {
  const { grid, cards } = servicesParts();
  await waitFor(
    () => {
      expect(grid.classList.contains(revealReadyClass), 'services grid is reveal ready').toBe(true);
      expect(grid.classList.contains(revealedClass), 'services grid is revealed').toBe(true);
    },
    { timeout: 4000 },
  );
  await waitFor(
    () => {
      expectRevealSettled(cards);
    },
    { timeout: 4000 },
  );
  return { grid, cards };
}

function expectRevealTransitions(cards: HTMLElement[]) {
  cards.forEach((card, i) => {
    const style = getComputedStyle(card);
    const delay = `${Number((i * 0.3).toFixed(2))}s`;
    expect(
      transitionList(style.transitionProperty),
      `service card ${i + 1} reveal transition properties`,
    ).toEqual(revealTransitionProperties);
    expect(
      transitionList(style.transitionDuration),
      `service card ${i + 1} reveal transition durations`,
    ).toEqual(revealTransitionDurations);
    expect(
      transitionList(style.transitionDelay),
      `service card ${i + 1} reveal transition delays`,
    ).toEqual(['0s', '0s', delay, delay]);
  });
}

function expectStackedServices(viewport: 'mobile' | 'tablet') {
  expectNoHorizontalOverflow();
  const { section, heading, grid, cards } = servicesParts();

  expectGridColumns(grid, 1);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);

  const firstLeft = cards[0]!.getBoundingClientRect().left;
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    expectVisibleInViewport(card);
    expect(
      Math.abs(rect.left - firstLeft),
      `${viewport} card ${i + 1} shares the column`,
    ).toBeLessThanOrEqual(1);
    if (i > 0) {
      expect(
        rect.top,
        `${viewport} service card ${i + 1} stacks below card ${i}`,
      ).toBeGreaterThanOrEqual(cards[i - 1]!.getBoundingClientRect().bottom - 1);
    }
  });

  expectNoHorizontalOverflow();
}

function expectDesktopServices() {
  expectNoHorizontalOverflow();
  const { section, heading, grid, cards } = servicesParts();

  expectGridColumns(grid, 3);
  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);

  const firstTop = cards[0]!.getBoundingClientRect().top;
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    expectVisibleInViewport(card);
    expect(
      Math.abs(rect.top - firstTop),
      `desktop card ${i + 1} shares the row`,
    ).toBeLessThanOrEqual(1);
    if (i > 0) {
      expect(
        rect.left,
        `desktop service card ${i + 1} sits beside card ${i}`,
      ).toBeGreaterThanOrEqual(cards[i - 1]!.getBoundingClientRect().right - 1);
    }
  });

  expectNoHorizontalOverflow();
  return { cards };
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    await waitForRevealSettled();
    expectStackedServices('mobile');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    await waitForRevealSettled();
    expectStackedServices('tablet');
  },
};

export const FocusedIcons = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForRevealSettled();
    const { cards } = servicesParts();
    expectCardPanels(cards);

    const [websites, apps, care] = cards as [HTMLElement, HTMLElement, HTMLElement];
    const websitesParts = serviceCardParts(websites);
    const appsParts = serviceCardParts(apps);
    const careParts = serviceCardParts(care);
    const baseBg = getComputedStyle(websites).backgroundColor;
    const baseBorder = getComputedStyle(websites).borderTopColor;

    await userEvent.tab();
    expect(document.activeElement, 'first tab focuses the website link').toBe(websitesParts.link);
    expect(websites.matches(':focus-within'), 'website card is active after the first tab').toBe(
      true,
    );
    await waitFor(() => {
      expect(
        getComputedStyle(websitesParts.icon).backgroundColor,
        'active website icon tile uses accent fill',
      ).toBe('rgb(31, 74, 58)');
    });
    expect(getComputedStyle(websites).backgroundColor, 'active card tints its background').not.toBe(
      baseBg,
    );
    expect(getComputedStyle(websites).borderTopColor, 'active card tints its border').not.toBe(
      baseBorder,
    );
    expect(getComputedStyle(websitesParts.icon).color, 'active icon uses accent ink').toBe(
      'rgb(248, 246, 238)',
    );
    expect(
      getComputedStyle(websitesParts.icon).borderTopColor,
      'active icon tile border uses accent',
    ).toBe('rgb(31, 74, 58)');
    expect(getComputedStyle(websitesParts.link).color, 'active link uses accent').toBe(
      'rgb(31, 74, 58)',
    );
    await waitFor(() => {
      expect(arrowOffset(websitesParts.arrow), 'active arrow shifts right').toBeCloseTo(2, 1);
    });

    const dots = Array.from(websites.querySelectorAll<SVGElement>('.icon-dot'));
    expect(dots, 'websites icon has three header dots').toHaveLength(3);
    dots.forEach((dot, i) => {
      const style = getComputedStyle(dot);
      expect(style.animationName, `dot ${i + 1} loops while card is active`).toBe('service-dot');
      expect(style.animationDuration, `dot ${i + 1} duration`).toBe('1.6s');
      expect(style.animationIterationCount, `dot ${i + 1} repeats`).toBe('infinite');
    });
    expect(getComputedStyle(dots[1]!).animationDelay, 'second dot delay').toBe('0.26s');
    expect(getComputedStyle(dots[2]!).animationDelay, 'third dot delay').toBe('0.52s');
    expectNoIconAnimations(apps);
    expectNoIconAnimations(care);

    await userEvent.tab();
    expect(document.activeElement, 'second tab focuses the web apps link').toBe(appsParts.link);
    expect(apps.matches(':focus-within'), 'web apps card is active after the second tab').toBe(
      true,
    );
    expectNoIconAnimations(websites);
    expectNoIconAnimations(care);

    const layers = Array.from(apps.querySelectorAll<SVGElement>('.icon-layers .layer'));
    expect(layers, 'web apps icon has three stacked layers').toHaveLength(3);
    const topStyle = getComputedStyle(layers[0]!);
    const middleStyle = getComputedStyle(layers[1]!);
    const bottomStyle = getComputedStyle(layers[2]!);
    expect(topStyle.animationName, 'active top layer loops').toBe('service-layer-top');
    expect(middleStyle.animationName, 'middle layer stays still').toBe('none');
    expect(bottomStyle.animationName, 'active bottom layer loops').toBe('service-layer-bottom');
    for (const [name, style] of [
      ['top', topStyle],
      ['bottom', bottomStyle],
    ] as const) {
      expect(style.animationDuration, `${name} layer duration`).toBe('2s');
      expect(style.animationTimingFunction, `${name} layer easing`).toBe('ease-in-out');
      expect(style.animationIterationCount, `${name} layer repeats`).toBe('infinite');
    }

    await userEvent.tab();
    expect(document.activeElement, 'third tab focuses the care link').toBe(careParts.link);
    expect(care.matches(':focus-within'), 'care card is active after the third tab').toBe(true);
    expectNoIconAnimations(websites);
    expectNoIconAnimations(apps);

    const refresh = care.querySelector<SVGElement>('.icon-refresh');
    if (!refresh) {
      throw new Error('Care service card is missing its refresh icon');
    }
    const refreshStyle = getComputedStyle(refresh);
    expect(refreshStyle.animationName, 'refresh icon spins while card is active').toBe(
      'service-spin',
    );
    expect(refreshStyle.animationDuration, 'refresh icon duration').toBe('4s');
    expect(refreshStyle.animationTimingFunction, 'refresh icon easing').toBe('linear');
    expect(refreshStyle.animationIterationCount, 'refresh icon repeats').toBe('infinite');

    const careSvg = care.querySelector<SVGSVGElement>('.service-icon svg');
    if (!careSvg) {
      throw new Error('Care service card is missing its service icon SVG');
    }
    expect(
      getComputedStyle(careSvg).overflow,
      'care icon SVG overflow is visible so the rotated refresh arrow is not clipped',
    ).toBe('visible');
  },
};

export const Focus = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    await waitForRevealSettled();
    const { cards } = servicesParts();
    expectCardPanels(cards);

    const first = cards[0]!;
    const { icon, link, arrow } = serviceCardParts(first);
    const baseBg = getComputedStyle(first).backgroundColor;
    const baseBorder = getComputedStyle(first).borderTopColor;

    await userEvent.tab();
    expect(document.activeElement, 'first tab focuses the first service link').toBe(link);
    expect(link.matches(':focus-visible'), 'service link matches :focus-visible').toBe(true);
    expect(first.matches(':focus-within'), 'focused card matches :focus-within').toBe(true);

    const cardStyle = getComputedStyle(first);
    expect(cardStyle.outlineStyle, 'focused card outline style').toBe('solid');
    expect(cardStyle.outlineWidth, 'focused card outline width').toBe('2px');
    expect(cardStyle.outlineColor, 'focused card outline uses accent').toBe('rgb(31, 74, 58)');
    expect(cardStyle.outlineOffset, 'focused card outline offset').toBe('3px');
    expect(getComputedStyle(link).outlineStyle, 'focused link suppresses its own outline').toBe(
      'none',
    );

    await waitFor(() => {
      expect(getComputedStyle(icon).backgroundColor, 'focused icon tile uses accent fill').toBe(
        'rgb(31, 74, 58)',
      );
    });
    expect(getComputedStyle(first).backgroundColor, 'focused card tints its background').not.toBe(
      baseBg,
    );
    expect(getComputedStyle(first).borderTopColor, 'focused card tints its border').not.toBe(
      baseBorder,
    );
    expect(getComputedStyle(link).color, 'focused link uses accent').toBe('rgb(31, 74, 58)');
    await waitFor(() => {
      expect(arrowOffset(arrow), 'focused arrow shifts right').toBeCloseTo(2, 1);
    });

    for (const dot of first.querySelectorAll<SVGElement>('.icon-dot')) {
      const style = getComputedStyle(dot);
      expect(style.animationName, 'focus within loops dots').toBe('service-dot');
      expect(style.animationDuration, 'focus within dot duration').toBe('1.6s');
    }
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    await waitForRevealSettled();
    const { cards } = expectDesktopServices();

    for (const card of cards) {
      expect(getComputedStyle(card).backgroundColor, 'service card uses the dark panel token').toBe(
        'rgb(35, 31, 27)',
      );
      const title = card.querySelector<HTMLElement>('.service-title');
      if (!title) {
        throw new Error('Service card is missing its title');
      }
      expect(getComputedStyle(title).color, 'service title uses the dark text token').toBe(
        'rgb(236, 231, 220)',
      );
    }
  },
};

export const ScrollReveal = {
  args: { lang: 'en' as Lang },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const { grid, cards } = await waitForRevealSettled();
    expect(
      grid.classList.contains(revealReadyClass) && grid.classList.contains(revealedClass),
      'services grid keeps its reveal-ready and revealed classes',
    ).toBe(true);
    expectRevealTransitions(cards);
    expectRevealSettled(cards);
  },
};
