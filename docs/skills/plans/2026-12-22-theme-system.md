# Theme System & Theme Chooser — Implementation Plan

**Date:** 2026-12-22
**Spec:** `docs/skills/specs/2026-12-22-theme-system-design.md`
**Status:** Proposed

## Task 1 — Four-scheme palette tokens in CSS

**Files**

- `src/styles/global.css`
- `src/components/story-helpers.ts` (color expectations only)
- `src/components/Hero.stories.ts`
- `src/components/TerminalCard.stories.ts`
- `src/components/Ticker.stories.ts`
- `src/components/Work.stories.ts`
- `src/components/Services.stories.ts`
- `src/components/About.stories.ts`
- `src/components/Contact.stories.ts`
- `src/components/Footer.stories.ts`

**Interfaces**

- Consumes: existing token names, `data-theme="light|dark"`, existing exact-color assertions in component stories.
- Produces:
  - Token selectors in the spec's order: `:root, :root[data-palette='sage']` light; `:root[data-theme='dark'], :root[data-palette='sage'][data-theme='dark']` dark; then `[data-palette='bone']`, `[data-palette='blueprint']`, `[data-palette='copper']` light and `[data-theme='dark']` dark blocks with the exact token tables from the spec.
  - New `--backdrop` token; `.project-gallery::backdrop` uses `var(--backdrop)`; `.btn-primary:hover` uses one `filter: brightness(1.06)` rule; remove the dark-only hover rule. Keep `--font-*` tokens only on `:root`.
  - `expectDarkTheme()` color values updated for Sage dark: `--bg` `#151a18`, body background `rgb(21, 26, 24)`.
  - Exact-color story assertions updated to Sage defaults: Hero/TerminalCard `rgb(16, 21, 19)`, text `rgb(229, 236, 232)`; Ticker accent `rgb(142, 199, 174)`; Work light focus accent `rgb(31, 81, 63)` / ink `rgb(247, 250, 248)`, dark focus accent `rgb(142, 199, 174)` / ink `rgb(15, 31, 24)` / muted `rgb(149, 166, 157)`, dark gallery bg `rgb(16, 21, 19)` / text `rgb(229, 236, 232)`; Services/About/Contact dark panel `rgb(26, 33, 30)`; About dark muted `rgb(149, 166, 157)` / text `rgb(229, 236, 232)`; Contact dark accent `rgb(142, 199, 174)` / ink `rgb(15, 31, 24)`; Footer dark muted `rgb(149, 166, 157)`.

**Steps and tests**

1. Replace the two token blocks with the 8 token blocks from the spec; add `--backdrop`; update backdrop, hover, and remove old toggle-independent token comments.
   Test: `npm run build` (CSS compiles in Astro build).
2. Update `expectDarkTheme()` and all exact-color story expectations listed above.
   Test: `npm test` (portable + Storybook tests), `npm run check`, `npm run fmt:check`.

## Task 2 — Theme module, shared pre-paint script, and Storybook palette matrix

**Files**

- `src/scripts/theme.ts` (new)
- `src/scripts/theme.test.ts` (new)
- `src/layouts/BaseLayout.astro`
- `src/pages/404.astro`
- `.storybook/preview.ts`
- `src/components/story-helpers.ts`

**Interfaces**

- Consumes: Task 1 token selectors (`data-theme`, `data-mode` not yet used by CSS, `data-palette`), localStorage key `vm-theme` values `light | dark`.
- Produces:
  - `src/scripts/theme.ts` exports: `THEME_STORAGE_KEY = 'vm-theme'`, `PALETTE_STORAGE_KEY = 'vm-palette'`, `DEFAULT_MODE = 'system'`, `DEFAULT_PALETTE = 'sage'`, `MODES`, `ThemeMode`, `PALETTES`, `ThemePalette`, `normalizeMode(value: unknown): ThemeMode`, `normalizePalette(value: unknown): ThemePalette`, `resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark'`, `themeInitScript: string`.
  - `BaseLayout.astro` and `404.astro` render `<script is:inline set:html={themeInitScript}></script>` in `<head>` before styles; no duplicated inline script.
  - `.storybook/preview.ts`: `palette` globalType with values `sage`, `bone`, `blueprint`, `copper` (titles `Sage & Graphite`, `Bone & Forest`, `Blueprint`, `Ink & Copper`); `initialGlobals.palette = 'sage'`; `beforeEach` sets `document.documentElement.dataset.theme` and `.mode` to resolved Storybook theme (`dark` or `light`), `.palette` to validated global, and clears `vm-theme` and `vm-palette` in `try/catch`.
  - `src/components/story-helpers.ts`: `expectDarkTheme()` also asserts `data-mode="dark"` and `data-palette="sage"`; new `paletteBg` map and `expectPalette(palette: ThemePalette, mode: 'light' | 'dark')` asserting `data-palette`, `--bg`, and computed body background for the 4 × 2 combinations specified in the spec.

**Steps and tests**

1. Add `theme.ts` helpers and `theme.test.ts` (normalizers, resolver, constants, `themeInitScript` behavior via happy-dom `window.eval` with seeded storage, stubbed `matchMedia`, invalid values, and storage throwing fallback light/Sage/Sage).
   Test: `npx vitest run src/scripts/theme.test.ts`.
2. Swap the inline head scripts in `BaseLayout.astro` and `404.astro` for the imported `themeInitScript`; add Storybook palette global/beforeEach; update `expectDarkTheme` and add `paletteBg` / `expectPalette`.
   Test: `npm run build` and confirm `vm-palette` inline init script exists in `dist/en/index.html`, `dist/pt/index.html`, and `dist/404.html`; then `npm test` and `npm run fmt:check`.

## Task 3 — Theme button and popover in the header

**Files**

- `src/content/site.ts`
- `src/components/Header.astro`
- `src/components/Header.stories.ts`
- `src/components/Header.test.ts`
- `src/styles/global.css`

**Interfaces**

- Consumes: `theme.ts` constants/normalizers/`resolveTheme`; root `data-mode`, `data-theme`, `data-palette`; Task 1 tokens; Storybook `palette` global; `darkGlobals`, `expectPalette`, `paletteBg` from story helpers; `Lang`/`content`.
- Produces:
  - `SiteContent['theme'] = { label, panelLabel, modeLabel, modes: { light, dark, system }, schemeLabel, schemes: Record<ThemePalette, string> }` with the exact EN/PT strings from the spec; remove `toLight`/`toDark`.
  - Header markup: `.theme-picker > button.theme-trigger[aria-haspopup="dialog"][aria-expanded][aria-controls]` + `.theme-panel[role="dialog"][hidden]` containing two `fieldset.theme-group` groups:
    - `.theme-mode-options`: native radios `name="theme-mode"` values `light`, `dark`, `system`; SSR `system` checked.
    - `.theme-scheme-options`: native radios `name="theme-palette"` values `sage`, `bone`, `blueprint`, `copper`; labels `.theme-scheme-option[data-palette="..."]` with two-half light/dark swatch and localized names; SSR `sage` checked.
    - Unique panel id `theme-panel-${lang}-${random}`; trigger retains `2.1rem × 1.7rem` pill geometry with 14px palette icon.
  - Header client script: open/close via trigger, outside pointerdown, Escape (focus returns to trigger); panel remains open on selection; mode changes set `data-mode`, `data-theme = resolveTheme(...)`, persist `vm-theme`; palette changes set `data-palette`, persist `vm-palette`; `matchMedia` change updates `data-theme` while mode is `system`; initial sync reads root data attributes without writing storage.
  - CSS: remove `.theme-toggle` and moon/sun icon rules; add `.theme-picker`, `.theme-trigger`, `.theme-panel`, `.theme-group`, `.theme-mode-options`, `.theme-scheme-options`, `.theme-scheme-option` swatch classes with per-palette variables: `sage` `#eff3f1` / `#1f513f` / `#151a18` / `#8ec7ae`; `bone` `#f3f1e8` / `#1f4a3a` / `#1b1916` / `#8fc0a9`; `blueprint` `#eef1f4` / `#1f4f80` / `#12171d` / `#8cb8e0`; `copper` `#f3f0ea` / `#91431e` / `#171513` / `#e0a273` (light bg / light accent / dark bg / dark accent); panel viewport-bounded width/position on mobile.
  - `Header.test.ts`: EN/PT assertions for trigger label, hidden dialog, legends, 3 mode radios (System checked), 4 scheme radios (Sage checked), and palette names.
  - `Header.stories.ts`: remove toggle/icon assumptions; add interaction stories for default/open state, keyboard/outside/Escape, mode persistence + System resolution, palette persistence, all 4 schemes × 2 modes token checks via `expectPalette`, Copper dark Storybook palette global, mobile open panel within viewport with no horizontal overflow, plus existing English/Portuguese/Mobile/Tablet/Dark layout stories.

**Steps and tests**

1. Update `site.ts` copy/types; replace Header markup and script; replace toggle CSS with picker styles.
   Test: `npm run check`, `npm run build`.
2. Update `Header.test.ts` and add/rewrite `Header.stories.ts` interaction stories.
   Test: `npx vitest run src/components/Header.test.ts`, `npm test` (includes Storybook a11y checks), `npm run fmt:check`.

## Task 4 — Documentation sync

**Files**

- `docs/skills/specs/2026-12-21-portfolio-redesign-design.md`
- `README.md`

**Interfaces**

- Consumes: `docs/skills/specs/2026-12-22-theme-system-design.md` and the implemented behavior.
- Produces:
  - Portfolio redesign spec marked `**Updated:** 2026-12-22`; old single B4/B2 token table and theme toggle description replaced by a pointer to the theme system spec and current theme model; relevant goals/behavior rows updated.
  - README overview describes the four schemes and Light/Dark/System theme chooser, with Sage & Graphite default.
  - No stale references to the old single toggle/theme table in either doc.

**Steps and tests**

1. Update both documentation files.
   Test: `npm run fmt:check`; verify with `grep` that `README.md` no longer describes only B4/B2 themes and that the redesigned spec points to `2026-12-22-theme-system-design.md`.

## Final verification

- `npm test` (portable + Storybook tests and a11y)
- `npm run check`
- `npm run build`
- `npm run fmt:check`
- Confirm the inline theme init script appears in built `/en/`, `/pt/`, and `404.html`.
