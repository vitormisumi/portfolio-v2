import { expect } from 'storybook/test';
import type { ThemePalette } from '../scripts/theme';

/** Story globals for built-in Storybook viewport presets. */
export const mobileGlobals = {
  viewport: { value: 'mobile1', isRotated: false },
};

export const tabletGlobals = {
  viewport: { value: 'tablet', isRotated: false },
};

export const desktopGlobals = {
  viewport: { value: 'desktop', isRotated: false },
};

export const darkGlobals = {
  theme: 'dark',
  viewport: { value: 'desktop', isRotated: false },
};

/** Width and height of the built-in presets used by the story tests. */
export const viewportSizes = {
  mobile: { width: 320, height: 568 },
  tablet: { width: 834, height: 1112 },
  desktop: { width: 1280, height: 1024 },
} as const;

export type ViewportName = keyof typeof viewportSizes;

const TOLERANCE = 1;

function describeElement(element: Element): string {
  const id = element.id ? `#${element.id}` : '';
  const className =
    typeof element.className === 'string' && element.className.trim()
      ? `.${element.className.trim().split(/\s+/).join('.')}`
      : '';
  return `${element.tagName.toLowerCase()}${id}${className}`;
}

/** Wait for pending style/layout work to settle before measuring geometry. */
export async function settleLayout(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

/** Verify the story runs at the expected built-in viewport dimensions. */
export function expectViewport(name: ViewportName): void {
  const { width, height } = viewportSizes[name];
  expect(window.innerWidth, `${name} viewport width`).toBe(width);
  expect(window.innerHeight, `${name} viewport height`).toBe(height);
}

/** Verify no document-level horizontal scrolling is introduced. */
export function expectNoHorizontalOverflow(tolerance = TOLERANCE): void {
  const viewportWidth = document.documentElement.clientWidth;
  expect(
    document.documentElement.scrollWidth,
    'documentElement scrollWidth fits the viewport',
  ).toBeLessThanOrEqual(viewportWidth + tolerance);
  expect(document.body.scrollWidth, 'body scrollWidth fits the viewport').toBeLessThanOrEqual(
    viewportWidth + tolerance,
  );
}

/** Verify an element renders with a non-zero box and is not hidden by CSS. */
export function expectVisible(element: Element, label = describeElement(element)): void {
  const style = getComputedStyle(element);
  expect(style.display, `${label} display`).not.toBe('none');
  expect(style.visibility, `${label} visibility`).not.toBe('hidden');
  expect(element.getClientRects().length, `${label} has layout boxes`).toBeGreaterThan(0);
  const rect = element.getBoundingClientRect();
  expect(rect.width, `${label} width`).toBeGreaterThan(0);
  expect(rect.height, `${label} height`).toBeGreaterThan(0);
}

/** Verify an element's horizontal bounds fit within the browser viewport. */
export function expectHorizontallyInViewport(
  element: Element,
  label = describeElement(element),
  tolerance = TOLERANCE,
): void {
  const rect = element.getBoundingClientRect();
  expect(rect.width, `${label} width`).toBeGreaterThan(0);
  expect(rect.left, `${label} left edge fits the viewport`).toBeGreaterThanOrEqual(-tolerance);
  expect(rect.right, `${label} right edge fits the viewport`).toBeLessThanOrEqual(
    window.innerWidth + tolerance,
  );
}

/** Verify an element is visible and fits horizontally within the viewport. */
export function expectVisibleInViewport(element: Element, label = describeElement(element)): void {
  expectVisible(element, label);
  expectHorizontallyInViewport(element, label);
}

/** Verify an element's horizontal bounds fit within a container. */
export function expectWithinHorizontally(
  element: Element,
  container: Element,
  label = describeElement(element),
  tolerance = TOLERANCE,
): void {
  const rect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  expect(rect.width, `${label} width`).toBeGreaterThan(0);
  expect(rect.left, `${label} left edge fits its container`).toBeGreaterThanOrEqual(
    containerRect.left - tolerance,
  );
  expect(rect.right, `${label} right edge fits its container`).toBeLessThanOrEqual(
    containerRect.right + tolerance,
  );
}

/** Verify a CSS grid resolves to the expected number of column tracks. */
export function expectGridColumns(element: Element, expected: number): void {
  const style = getComputedStyle(element);
  expect(style.display, `${describeElement(element)} display`).toBe('grid');
  const tracks = style.gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
  expect(tracks, `${describeElement(element)} grid column tracks`).toHaveLength(expected);
}

/** Verify sibling boxes do not overlap each other. */
export function expectNoOverlaps(elements: Element[], label = 'elements'): void {
  for (let i = 0; i < elements.length; i += 1) {
    for (let j = i + 1; j < elements.length; j += 1) {
      const a = elements[i].getBoundingClientRect();
      const b = elements[j].getBoundingClientRect();
      const overlaps =
        a.left < b.right - TOLERANCE &&
        b.left < a.right - TOLERANCE &&
        a.top < b.bottom - TOLERANCE &&
        b.top < a.bottom - TOLERANCE;
      expect(overlaps, `${label} ${i} and ${j} do not overlap`).toBe(false);
    }
  }
}

/** Base surface token for every scheme and appearance mode. */
export const paletteBg: Record<ThemePalette, { light: string; dark: string }> = {
  bone: { light: '#f3f1e8', dark: '#1b1916' },
  grey: { light: '#f0f1f2', dark: '#141618' },
  blueprint: { light: '#eef1f4', dark: '#12171d' },
  copper: { light: '#f3f0ea', dark: '#171513' },
};

function hexToRgb(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255})`;
}

/** Verify the root palette state and its base surface token for a scheme/mode pair. */
export function expectPalette(palette: ThemePalette, mode: 'light' | 'dark'): void {
  const root = document.documentElement;
  const expectedBg = paletteBg[palette][mode];
  expect(root.dataset.palette, 'root data-palette').toBe(palette);
  expect(
    getComputedStyle(root).getPropertyValue('--bg').trim(),
    `${palette} ${mode} --bg token`,
  ).toBe(expectedBg);
  expect(
    getComputedStyle(document.body).backgroundColor,
    `${palette} ${mode} body background`,
  ).toBe(hexToRgb(expectedBg));
}

/** Verify the root dark theme and its base surface token are active. */
export function expectDarkTheme(): void {
  const root = document.documentElement;
  expect(root.dataset.mode, 'root data-mode').toBe('dark');
  expect(root.dataset.theme, 'root data-theme').toBe('dark');
  expect(root.dataset.palette, 'root data-palette').toBe('bone');
  expect(getComputedStyle(root).getPropertyValue('--bg').trim(), 'dark --bg token').toBe('#1b1916');
  expect(getComputedStyle(document.body).backgroundColor, 'dark body background').toBe(
    'rgb(27, 25, 22)',
  );
}
