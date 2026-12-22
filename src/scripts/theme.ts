export const THEME_STORAGE_KEY = 'vm-theme';
export const PALETTE_STORAGE_KEY = 'vm-palette';
export const THEME_CHANGE_EVENT = 'vm:theme-change';
export const DEFAULT_MODE = 'system';
export const DEFAULT_PALETTE = 'bone';
export const MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof MODES)[number];
export const PALETTES = ['bone', 'grey', 'blueprint', 'copper'] as const;
export type ThemePalette = (typeof PALETTES)[number];

export function normalizeMode(value: unknown): ThemeMode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value)
    ? (value as ThemeMode)
    : DEFAULT_MODE;
}

export function normalizePalette(value: unknown): ThemePalette {
  return typeof value === 'string' && (PALETTES as readonly string[]).includes(value)
    ? (value as ThemePalette)
    : DEFAULT_PALETTE;
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'system') {
    return prefersDark ? 'dark' : 'light';
  }
  return mode;
}

/**
 * Self-contained pre-paint theme initializer. Mirrors `normalizeMode`,
 * `normalizePalette` and `resolveTheme` without imports so it can be injected
 * inline in the document head. Never writes to localStorage.
 */
export const themeInitScript = `(function () {
  var root = document.documentElement;
  try {
    var mode = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    if (${JSON.stringify(MODES)}.indexOf(mode) === -1) mode = ${JSON.stringify(DEFAULT_MODE)};
    var palette = localStorage.getItem(${JSON.stringify(PALETTE_STORAGE_KEY)});
    if (${JSON.stringify(PALETTES)}.indexOf(palette) === -1) palette = ${JSON.stringify(DEFAULT_PALETTE)};
    var theme = mode === 'system'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : mode;
    root.dataset.mode = mode;
    root.dataset.theme = theme;
    root.dataset.palette = palette;
  } catch (e) {
    root.dataset.mode = 'light';
    root.dataset.theme = 'light';
    root.dataset.palette = 'bone';
  }
})();`;
