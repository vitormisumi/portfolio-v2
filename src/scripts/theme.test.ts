import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  MODES,
  PALETTES,
  PALETTE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  normalizeMode,
  normalizePalette,
  resolveTheme,
  themeInitScript,
} from './theme';

function createStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: vi.fn((key: string): string | null => items.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      items.set(key, String(value));
    }),
    removeItem: vi.fn((key: string) => {
      items.delete(key);
    }),
    clear: vi.fn(() => items.clear()),
    key: vi.fn((index: number) => Array.from(items.keys())[index] ?? null),
    get length() {
      return items.size;
    },
  };
}

let storage: ReturnType<typeof createStorage>;

beforeEach(() => {
  storage = createStorage();
  vi.stubGlobal('localStorage', storage);
  const dataset = document.documentElement.dataset;
  delete dataset.mode;
  delete dataset.theme;
  delete dataset.palette;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function stubMatchMedia(prefersDark: boolean) {
  const matchMedia = vi.fn((query: string) => ({
    matches: prefersDark,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(window, 'matchMedia').mockImplementation(
    matchMedia as unknown as typeof window.matchMedia,
  );
  return matchMedia;
}

function seed(opts: { theme?: string; palette?: string; prefersDark?: boolean }) {
  if (opts.theme !== undefined) {
    storage.items.set(THEME_STORAGE_KEY, opts.theme);
  }
  if (opts.palette !== undefined) {
    storage.items.set(PALETTE_STORAGE_KEY, opts.palette);
  }
  return stubMatchMedia(opts.prefersDark ?? false);
}

describe('theme constants', () => {
  test('exports storage keys, defaults, and ordered option lists', () => {
    expect(THEME_STORAGE_KEY).toBe('vm-theme');
    expect(PALETTE_STORAGE_KEY).toBe('vm-palette');
    expect(DEFAULT_MODE).toBe('system');
    expect(DEFAULT_PALETTE).toBe('sage');
    expect(MODES).toEqual(['light', 'dark', 'system']);
    expect(PALETTES).toEqual(['sage', 'bone', 'blueprint', 'copper']);
  });
});

describe('normalizeMode', () => {
  test.each(MODES)('keeps valid mode %s', (mode) => {
    expect(normalizeMode(mode)).toBe(mode);
  });

  test.each([
    ['unknown', 'auto'],
    ['empty', ''],
    ['wrong case', 'DARK'],
    ['palette value', 'sage'],
    ['null', null],
    ['undefined', undefined],
    ['number', 1],
    ['object', { mode: 'dark' }],
  ])('falls back to system for %s', (_label, value) => {
    expect(normalizeMode(value)).toBe('system');
  });
});

describe('normalizePalette', () => {
  test.each(PALETTES)('keeps valid palette %s', (palette) => {
    expect(normalizePalette(palette)).toBe(palette);
  });

  test.each([
    ['unknown', 'rainbow'],
    ['empty', ''],
    ['wrong case', 'Sage'],
    ['mode value', 'dark'],
    ['null', null],
    ['undefined', undefined],
    ['number', 2],
    ['object', { palette: 'bone' }],
  ])('falls back to sage for %s', (_label, value) => {
    expect(normalizePalette(value)).toBe('sage');
  });
});

describe('resolveTheme', () => {
  test('returns explicit modes regardless of system preference', () => {
    expect(resolveTheme('light', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('dark', true)).toBe('dark');
  });

  test('resolves system mode from prefers-color-scheme', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('themeInitScript', () => {
  test('defaults to system mode, OS theme, and sage palette when storage is empty', () => {
    const matchMedia = seed({ prefersDark: true });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('system');
    expect(dataset.theme).toBe('dark');
    expect(dataset.palette).toBe('sage');
    expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
  });

  test('resolves system mode to light when the OS is light', () => {
    seed({ prefersDark: false });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('system');
    expect(dataset.theme).toBe('light');
    expect(dataset.palette).toBe('sage');
  });

  test('applies valid stored mode and palette without consulting the OS for explicit modes', () => {
    const matchMedia = seed({ theme: 'dark', palette: 'copper', prefersDark: false });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('dark');
    expect(dataset.theme).toBe('dark');
    expect(dataset.palette).toBe('copper');
    expect(matchMedia).not.toHaveBeenCalled();
  });

  test('keeps light mode when stored and the OS prefers dark', () => {
    seed({ theme: 'light', palette: 'bone', prefersDark: true });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('light');
    expect(dataset.theme).toBe('light');
    expect(dataset.palette).toBe('bone');
  });

  test('resolves stored system mode against the OS and applies stored palette', () => {
    const matchMedia = seed({ theme: 'system', palette: 'blueprint', prefersDark: true });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('system');
    expect(dataset.theme).toBe('dark');
    expect(dataset.palette).toBe('blueprint');
    expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
  });

  test('normalizes invalid stored values to system, OS theme, and sage', () => {
    seed({ theme: 'neon', palette: 'rainbow', prefersDark: true });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('system');
    expect(dataset.theme).toBe('dark');
    expect(dataset.palette).toBe('sage');
  });

  test('falls back to light mode, light theme, and sage when localStorage throws', () => {
    stubMatchMedia(true);
    storage.getItem.mockImplementation(() => {
      throw new Error('storage blocked');
    });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('light');
    expect(dataset.theme).toBe('light');
    expect(dataset.palette).toBe('sage');
  });

  test('falls back to light mode, light theme, and sage when matchMedia throws', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(() => {
      throw new Error('matchMedia blocked');
    });

    window.eval(themeInitScript);

    const dataset = document.documentElement.dataset;
    expect(dataset.mode).toBe('light');
    expect(dataset.theme).toBe('light');
    expect(dataset.palette).toBe('sage');
  });

  test('never writes to localStorage', () => {
    seed({ theme: 'dark', palette: 'bone', prefersDark: true });

    window.eval(themeInitScript);

    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.items.get(THEME_STORAGE_KEY)).toBe('dark');
    expect(storage.items.get(PALETTE_STORAGE_KEY)).toBe('bone');
  });
});
