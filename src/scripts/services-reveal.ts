export const SERVICES_GRID_SELECTOR = '.services-grid';
export const REVEAL_READY_CLASS = 'is-reveal-ready';
export const REVEALED_CLASS = 'is-revealed';
export const REVEAL_THRESHOLD = 0.15;
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export type RevealEntry = Pick<IntersectionObserverEntry, 'isIntersecting' | 'target'>;

export type RevealCallback = (entries: readonly RevealEntry[]) => void;

export interface RevealObserver {
  observe(target: Element): void;
  unobserve(target: Element): void;
  disconnect(): void;
}

export type RevealObserverFactory = (
  callback: RevealCallback,
  options: IntersectionObserverInit,
) => RevealObserver;

export type RevealMatchMedia = (query: string) => Pick<MediaQueryList, 'matches'>;

export interface ServicesRevealOptions {
  observerFactory?: RevealObserverFactory;
  matchMedia?: RevealMatchMedia;
}

function prefersReducedMotion(options: ServicesRevealOptions): boolean {
  if (options.matchMedia) {
    return options.matchMedia(REDUCED_MOTION_QUERY).matches;
  }
  if (typeof globalThis.matchMedia !== 'function') return false;
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function resolveObserverFactory(options: ServicesRevealOptions): RevealObserverFactory | undefined {
  if (options.observerFactory) return options.observerFactory;
  if (typeof globalThis.IntersectionObserver !== 'function') return undefined;
  return (callback, observerOptions) =>
    new globalThis.IntersectionObserver((entries) => callback(entries), observerOptions);
}

export function setupServicesReveal(
  root: ParentNode = document,
  options: ServicesRevealOptions = {},
): void {
  if (prefersReducedMotion(options)) return;

  const grid = root.querySelector<HTMLElement>(SERVICES_GRID_SELECTOR);
  if (!grid) return;

  const createObserver = resolveObserverFactory(options);
  if (!createObserver) return;

  let revealed = false;
  const observer = createObserver(
    (entries) => {
      if (revealed) return;
      if (!entries.some((entry) => entry.isIntersecting)) return;
      revealed = true;
      grid.classList.add(REVEALED_CLASS);
      observer.unobserve(grid);
      observer.disconnect();
    },
    { threshold: REVEAL_THRESHOLD },
  );

  grid.classList.add(REVEAL_READY_CLASS);
  observer.observe(grid);
}
