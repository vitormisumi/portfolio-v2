import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  REDUCED_MOTION_QUERY,
  REVEAL_READY_CLASS,
  REVEAL_THRESHOLD,
  REVEALED_CLASS,
  SERVICES_GRID_SELECTOR,
  setupServicesReveal,
  type RevealCallback,
  type RevealObserver,
  type RevealObserverFactory,
} from './services-reveal';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function createRoot(withGrid = true): HTMLElement {
  const root = document.createElement('section');
  if (withGrid) {
    root.innerHTML = `
      <div class="services-grid">
        <article class="service-card"></article>
        <article class="service-card"></article>
      </div>
    `;
  }
  document.body.append(root);
  return root;
}

function gridOf(root: ParentNode): HTMLElement {
  const grid = root.querySelector<HTMLElement>(SERVICES_GRID_SELECTOR);
  if (!grid) throw new Error('test grid missing');
  return grid;
}

function createMatchMedia(reduced: boolean) {
  return vi.fn((query: string) => ({ matches: reduced && query === REDUCED_MOTION_QUERY }));
}

function createFakeObserver() {
  let callback: RevealCallback | undefined;
  let init: IntersectionObserverInit | undefined;
  const observe = vi.fn();
  const unobserve = vi.fn();
  const disconnect = vi.fn();
  const observer: RevealObserver = { observe, unobserve, disconnect };
  const factory = vi.fn<RevealObserverFactory>((cb, observerInit) => {
    callback = cb;
    init = observerInit;
    return observer;
  });

  function intersect(isIntersecting: boolean, target: Element) {
    if (!callback) throw new Error('observer callback not captured');
    callback([{ isIntersecting, target }]);
  }

  return {
    factory,
    observe,
    unobserve,
    disconnect,
    intersect,
    getInit: () => init,
  };
}

describe('services reveal constants', () => {
  test('exports the grid selector, classes, threshold, and reduced-motion query', () => {
    expect(SERVICES_GRID_SELECTOR).toBe('.services-grid');
    expect(REVEAL_READY_CLASS).toBe('is-reveal-ready');
    expect(REVEALED_CLASS).toBe('is-revealed');
    expect(REVEAL_THRESHOLD).toBe(0.15);
    expect(REDUCED_MOTION_QUERY).toBe('(prefers-reduced-motion: reduce)');
  });
});

describe('setupServicesReveal', () => {
  test('marks the grid ready and observes it at the reveal threshold', () => {
    const root = createRoot();
    const grid = gridOf(root);
    const matchMedia = createMatchMedia(false);
    const fake = createFakeObserver();

    setupServicesReveal(root, { observerFactory: fake.factory, matchMedia });

    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
    expect(fake.factory).toHaveBeenCalledTimes(1);
    expect(fake.getInit()).toEqual({ threshold: REVEAL_THRESHOLD });
    expect(grid.classList.contains(REVEAL_READY_CLASS)).toBe(true);
    expect(grid.classList.contains(REVEALED_CLASS)).toBe(false);
    expect(fake.observe).toHaveBeenCalledTimes(1);
    expect(fake.observe).toHaveBeenCalledWith(grid);
    expect(fake.unobserve).not.toHaveBeenCalled();
    expect(fake.disconnect).not.toHaveBeenCalled();
  });

  test('reveals the grid on first intersection and disconnects one-shot', () => {
    const root = createRoot();
    const grid = gridOf(root);
    const fake = createFakeObserver();

    setupServicesReveal(root, {
      observerFactory: fake.factory,
      matchMedia: createMatchMedia(false),
    });

    fake.intersect(false, grid);
    expect(grid.classList.contains(REVEALED_CLASS)).toBe(false);
    expect(fake.unobserve).not.toHaveBeenCalled();
    expect(fake.disconnect).not.toHaveBeenCalled();

    fake.intersect(true, grid);
    expect(grid.classList.contains(REVEAL_READY_CLASS)).toBe(true);
    expect(grid.classList.contains(REVEALED_CLASS)).toBe(true);
    expect(fake.unobserve).toHaveBeenCalledTimes(1);
    expect(fake.unobserve).toHaveBeenCalledWith(grid);
    expect(fake.disconnect).toHaveBeenCalledTimes(1);

    fake.intersect(true, grid);
    expect(fake.unobserve).toHaveBeenCalledTimes(1);
    expect(fake.disconnect).toHaveBeenCalledTimes(1);
  });

  test('leaves the grid and cards visible when reduced motion is preferred', () => {
    const root = createRoot();
    const grid = gridOf(root);
    const cards = grid.querySelectorAll('.service-card');
    const matchMedia = createMatchMedia(true);
    const fake = createFakeObserver();

    setupServicesReveal(root, { observerFactory: fake.factory, matchMedia });

    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
    expect(fake.factory).not.toHaveBeenCalled();
    expect(grid.classList.contains(REVEAL_READY_CLASS)).toBe(false);
    expect(grid.classList.contains(REVEALED_CLASS)).toBe(false);
    expect(cards).toHaveLength(2);
    cards.forEach((card) => expect(card.className).toBe('service-card'));
  });

  test('does nothing and does not throw when IntersectionObserver is absent', () => {
    const root = createRoot();
    const grid = gridOf(root);
    vi.stubGlobal('IntersectionObserver', undefined);

    expect(() => setupServicesReveal(root, { matchMedia: createMatchMedia(false) })).not.toThrow();

    expect(grid.classList.contains(REVEAL_READY_CLASS)).toBe(false);
    expect(grid.classList.contains(REVEALED_CLASS)).toBe(false);
  });

  test('is a no-op when the root has no services grid', () => {
    const root = createRoot(false);
    const fake = createFakeObserver();
    const matchMedia = createMatchMedia(false);

    expect(() =>
      setupServicesReveal(root, { observerFactory: fake.factory, matchMedia }),
    ).not.toThrow();

    expect(fake.factory).not.toHaveBeenCalled();
    expect(root.querySelector(SERVICES_GRID_SELECTOR)).toBeNull();
  });

  test('defaults to the document root, global matchMedia, and global IntersectionObserver', () => {
    const root = createRoot();
    const grid = gridOf(root);
    const matchMedia = vi.fn(() => ({ matches: false }));
    vi.stubGlobal('matchMedia', matchMedia);

    const instances: Array<{
      options?: IntersectionObserverInit;
      observe: ReturnType<typeof vi.fn>;
    }> = [];
    class FakeIntersectionObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(
        public callback: IntersectionObserverCallback,
        public options?: IntersectionObserverInit,
      ) {
        instances.push(this);
      }
    }
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

    setupServicesReveal();

    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
    expect(grid.classList.contains(REVEAL_READY_CLASS)).toBe(true);
    expect(instances).toHaveLength(1);
    expect(instances[0]!.options).toEqual({ threshold: REVEAL_THRESHOLD });
    expect(instances[0]!.observe).toHaveBeenCalledWith(grid);
  });
});
