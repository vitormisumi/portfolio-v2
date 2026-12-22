# Theme System & Theme Chooser — Design Spec

**Date:** 2026-12-22
**Updated:** 2026-12-22
**Status:** Proposed
**Tier:** 3 — project
**Updates:** palette and theme behavior in `docs/skills/specs/2026-12-21-portfolio-redesign-design.md`

## Problem

Light and dark mode initially shipped as two unrelated schemes (a warm bone light scheme and a dark graphite scheme with green accents), and visitors could only toggle between them. The single-scheme work produced four cohesive palettes — each with a light and a dark token set — that can become a visible feature: a compact theme chooser where visitors pick the color scheme and choose Light, Dark, or System mode. In the final palette set, **Bone & Forest** is the default and the monochrome **Graphite & Silver** scheme replaces the earlier green-accented graphite scheme.

This also serves as a portfolio selling point by demonstrating token architecture, no-flash persistence, system preference handling, accessible native controls, and fully tested theming.

## Goals

- Offer four curated color schemes, each with light and dark token sets:
  **Bone & Forest** (default), **Graphite & Silver** (monochrome grey), **Blueprint**, and **Ink & Copper**.
- Replace the standalone sun/moon toggle with one compact **Theme** button that opens a popover controlling:
  - **Mode:** Light / Dark / System.
  - **Color scheme:** the four schemes with an active-mode mini preview tile.
- Default to **System** mode and **Bone & Forest**.
- Persist mode and scheme separately in `localStorage`: `vm-theme` (`light` | `dark` | `system`) and `vm-palette` (`bone` | `grey` | `blueprint` | `copper`). Existing `vm-theme` values stay valid; invalid stored palette values (including ids from the removed green scheme) normalize to `bone`.
- Apply the stored theme before first paint in every page shell, including the 404 page, with no flash of the wrong theme.
- Follow OS appearance changes live while mode is `system`, and keep everything keyboard and screen-reader accessible.
- Preserve the current header layout and mobile geometry; the new trigger keeps the old toggle's compact pill footprint.
- Verify all four schemes in both modes in Storybook and automated tests.

## Non-goals

- No user-created/custom themes, theme editor, accounts, or server-side persistence.
- No cross-tab synchronization (`storage` event); optional future enhancement.
- No URL query parameter for themes.
- No theme picker on the 404 page (it only honors stored mode and scheme).
- No additional schemes beyond the four in this pass. Adding a scheme later means a new CSS token block, an entry in `theme.ts`, localized names in `site.ts`, per-palette swatch variables, and updated story/test swatch entries.
- No changes to site layout, copy (other than replacing theme labels with the new localized control copy), sections, fonts, or content.
- No new dependencies.

## Design

### Theme model and DOM state

`document.documentElement` carries three data attributes:

| Attribute      | Values                                | Meaning                                    |
| -------------- | ------------------------------------- | ------------------------------------------ |
| `data-mode`    | `light`, `dark`, `system`             | Visitor's selected mode preference         |
| `data-theme`   | `light`, `dark`                       | Effective appearance used by CSS selectors |
| `data-palette` | `bone`, `grey`, `blueprint`, `copper` | Selected color scheme                      |

CSS continues to key light/dark tokens off `data-theme`; `data-mode` exists for the UI state and system-change handling. When `data-mode="system"`, `data-theme` resolves from `matchMedia('(prefers-color-scheme: dark)')`.

Defaults when storage is missing, invalid, or unavailable: `data-mode="light"` fallback only if the head script throws; otherwise missing/invalid values normalize to `data-mode="system"`, `data-theme` resolved from the OS, `data-palette="bone"`.

### Shared theme module — `src/scripts/theme.ts`

New module exporting:

```ts
export const THEME_STORAGE_KEY = 'vm-theme';
export const PALETTE_STORAGE_KEY = 'vm-palette';
export const DEFAULT_MODE = 'system';
export const DEFAULT_PALETTE = 'bone';
export const MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof MODES)[number];
export const PALETTES = ['bone', 'grey', 'blueprint', 'copper'] as const;
export type ThemePalette = (typeof PALETTES)[number];

export function normalizeMode(value: unknown): ThemeMode;
export function normalizePalette(value: unknown): ThemePalette;
export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark';
export const themeInitScript: string;
```

- `normalizeMode` returns `'system'` for anything not in `MODES`; `normalizePalette` returns `'bone'` for anything not in `PALETTES`.
- `resolveTheme` returns `mode` when explicit; for `'system'` returns `prefersDark ? 'dark' : 'light'`.
- `themeInitScript` is a self-contained inline script string using no imports. It reads `vm-theme` and `vm-palette` from `localStorage` inside `try/catch`, normalizes invalid/missing values, resolves the effective theme from `matchMedia('(prefers-color-scheme: dark)').matches`, and sets `data-mode`, `data-theme`, and `data-palette` on `document.documentElement`. If anything throws it sets `data-mode="light"`, `data-theme="light"`, `data-palette="bone"`.

Both `src/layouts/BaseLayout.astro` and `src/pages/404.astro` import `themeInitScript` and render it in `<head>` before styles with `<script is:inline set:html={themeInitScript}></script>`, replacing the duplicated inline scripts. No duplicate script source.

### Palette tokens — `src/styles/global.css`

All schemes keep the existing token names. Add `--backdrop` for the gallery backdrop and keep typography tokens only on `:root`. Token selectors, in this order:

1. `:root, :root[data-palette='bone']` — Bone light + `color-scheme: light`.
2. `:root[data-theme='dark'], :root[data-palette='bone'][data-theme='dark']` — Bone dark + `color-scheme: dark`.
3. `:root[data-palette='grey']` — Grey light.
4. `:root[data-palette='grey'][data-theme='dark']` — Grey dark + `color-scheme: dark`.
5. `:root[data-palette='blueprint']` — Blueprint light.
6. `:root[data-palette='blueprint'][data-theme='dark']` — Blueprint dark + `color-scheme: dark`.
7. `:root[data-palette='copper']` — Copper light.
8. `:root[data-palette='copper'][data-theme='dark']` — Copper dark + `color-scheme: dark`.

Every dark block defines every color token. `.project-gallery::backdrop` uses `var(--backdrop)`. The `.btn-primary:hover` rule is unified to `filter: brightness(1.06)` for all themes (remove the dark-only override). Terminal traffic-light dots remain fixed macOS colors.

**Bone & Forest — default**

| Token              | Light                                     | Dark                         |
| ------------------ | ----------------------------------------- | ---------------------------- |
| `--bg`             | `#f3f1e8`                                 | `#1b1916`                    |
| `--panel`          | `#fbfaf5`                                 | `#231f1b`                    |
| `--line`           | `#d9d5c7`                                 | `#3a3530`                    |
| `--grid`           | `rgba(34, 29, 20, 0.045)`                 | `rgba(243, 237, 224, 0.03)`  |
| `--grid-glow-rgb`  | `31 74 58`                                | `143 192 169`                |
| `--grid-lit-alpha` | `0.27`                                    | `0.27`                       |
| `--text`           | `#1f1e18`                                 | `#ece7dc`                    |
| `--muted`          | `#5f5c50`                                 | `#a9a193`                    |
| `--accent`         | `#1f4a3a`                                 | `#8fc0a9`                    |
| `--accent-ink`     | `#f8f6ee`                                 | `#13201b`                    |
| `--term-bg`        | `#fbfaf5`                                 | `#14120f`                    |
| `--term-border`    | `rgba(31, 74, 58, 0.32)`                  | `rgba(143, 192, 169, 0.3)`   |
| `--term-glow`      | `rgba(31, 74, 58, 0.04)`                  | `rgba(143, 192, 169, 0.045)` |
| `--panel-shadow`   | `0 0.5rem 1.75rem rgba(31, 28, 20, 0.07)` | `none`                       |
| `--status-ok`      | `var(--accent)`                           | `var(--accent)`              |
| `--error`          | `#b3402f`                                 | `#e08a72`                    |
| `--backdrop`       | `rgba(20, 16, 11, 0.78)`                  | `rgba(20, 16, 11, 0.78)`     |

**Graphite & Silver**

| Token              | Light                                     | Dark                         |
| ------------------ | ----------------------------------------- | ---------------------------- |
| `--bg`             | `#f0f1f2`                                 | `#141618`                    |
| `--panel`          | `#f9fafb`                                 | `#1b1e21`                    |
| `--line`           | `#d5d8db`                                 | `#31353a`                    |
| `--grid`           | `rgba(28, 32, 35, 0.045)`                 | `rgba(235, 238, 240, 0.03)`  |
| `--grid-glow-rgb`  | `54 59 63`                                | `192 199 204`                |
| `--grid-lit-alpha` | `0.27`                                    | `0.27`                       |
| `--text`           | `#1b1e20`                                 | `#e6e9eb`                    |
| `--muted`          | `#5a6166`                                 | `#9aa2a8`                    |
| `--accent`         | `#363b3f`                                 | `#c0c7cc`                    |
| `--accent-ink`     | `#f7f8f9`                                 | `#15181a`                    |
| `--term-bg`        | `#f9fafb`                                 | `#101214`                    |
| `--term-border`    | `rgba(54, 59, 63, 0.32)`                  | `rgba(192, 199, 204, 0.3)`   |
| `--term-glow`      | `rgba(54, 59, 63, 0.04)`                  | `rgba(192, 199, 204, 0.045)` |
| `--panel-shadow`   | `0 0.5rem 1.75rem rgba(20, 23, 25, 0.07)` | `none`                       |
| `--status-ok`      | `var(--accent)`                           | `var(--accent)`              |
| `--error`          | `#b3402f`                                 | `#e08a72`                    |
| `--backdrop`       | `rgba(10, 12, 13, 0.78)`                  | `rgba(10, 12, 13, 0.78)`     |

**Blueprint**

| Token              | Light                                     | Dark                         |
| ------------------ | ----------------------------------------- | ---------------------------- |
| `--bg`             | `#eef1f4`                                 | `#12171d`                    |
| `--panel`          | `#f8fafc`                                 | `#191f27`                    |
| `--line`           | `#d3dae1`                                 | `#2c3642`                    |
| `--grid`           | `rgba(23, 35, 48, 0.045)`                 | `rgba(230, 238, 246, 0.03)`  |
| `--grid-glow-rgb`  | `31 79 128`                               | `140 184 224`                |
| `--grid-lit-alpha` | `0.27`                                    | `0.27`                       |
| `--text`           | `#15202b`                                 | `#e6edf3`                    |
| `--muted`          | `#52616f`                                 | `#97a6b4`                    |
| `--accent`         | `#1f4f80`                                 | `#8cb8e0`                    |
| `--accent-ink`     | `#f5f9fd`                                 | `#0f1c29`                    |
| `--term-bg`        | `#f8fafc`                                 | `#0d1217`                    |
| `--term-border`    | `rgba(31, 79, 128, 0.32)`                 | `rgba(140, 184, 224, 0.3)`   |
| `--term-glow`      | `rgba(31, 79, 128, 0.04)`                 | `rgba(140, 184, 224, 0.045)` |
| `--panel-shadow`   | `0 0.5rem 1.75rem rgba(20, 30, 42, 0.07)` | `none`                       |
| `--status-ok`      | `var(--accent)`                           | `var(--accent)`              |
| `--error`          | `#b3402f`                                 | `#e08a72`                    |
| `--backdrop`       | `rgba(9, 15, 22, 0.78)`                   | `rgba(9, 15, 22, 0.78)`      |

**Ink & Copper**

| Token              | Light                                     | Dark                         |
| ------------------ | ----------------------------------------- | ---------------------------- |
| `--bg`             | `#f3f0ea`                                 | `#171513`                    |
| `--panel`          | `#fbf9f5`                                 | `#201d19`                    |
| `--line`           | `#dbd5cb`                                 | `#37322b`                    |
| `--grid`           | `rgba(36, 30, 22, 0.045)`                 | `rgba(245, 238, 228, 0.03)`  |
| `--grid-glow-rgb`  | `145 67 30`                               | `224 162 115`                |
| `--grid-lit-alpha` | `0.27`                                    | `0.27`                       |
| `--text`           | `#241f19`                                 | `#ebe6de`                    |
| `--muted`          | `#665e54`                                 | `#a69d91`                    |
| `--accent`         | `#91431e`                                 | `#e0a273`                    |
| `--accent-ink`     | `#fbf6ef`                                 | `#21150c`                    |
| `--term-bg`        | `#fbf9f5`                                 | `#110f0d`                    |
| `--term-border`    | `rgba(145, 67, 30, 0.32)`                 | `rgba(224, 162, 115, 0.3)`   |
| `--term-glow`      | `rgba(145, 67, 30, 0.04)`                 | `rgba(224, 162, 115, 0.045)` |
| `--panel-shadow`   | `0 0.5rem 1.75rem rgba(36, 28, 20, 0.07)` | `none`                       |
| `--status-ok`      | `var(--accent)`                           | `var(--accent)`              |
| `--error`          | `#b3402f`                                 | `#e58a72`                    |
| `--backdrop`       | `rgba(16, 12, 9, 0.78)`                   | `rgba(16, 12, 9, 0.78)`      |

Contrast checks on `--bg` (WCAG AA minimum 4.5:1, measured):

| Scheme    | Mode  | text  | muted | accent | accent-ink on accent | error |
| --------- | ----- | ----- | ----- | ------ | -------------------- | ----- |
| Bone      | Light | 14.76 | 5.92  | 8.84   | 9.25                 | 5.03  |
| Bone      | Dark  | 14.22 | 6.85  | 8.59   | 8.22                 | 6.72  |
| Grey      | Light | 14.82 | 5.57  | 10.01  | 10.65                | 5.03  |
| Grey      | Dark  | 14.87 | 7.00  | 10.61  | 10.43                | 6.95  |
| Blueprint | Light | 14.55 | 5.62  | 7.44   | 7.98                 | 5.02  |
| Blueprint | Dark  | 15.24 | 7.23  | 8.62   | 8.25                 | 6.90  |
| Copper    | Light | 14.37 | 5.60  | 6.10   | 6.46                 | 5.00  |
| Copper    | Dark  | 14.66 | 6.81  | 8.31   | 8.14                 | 7.12  |

### Content copy — `src/content/site.ts`

Replace the `theme: { toLight, toDark }` field with:

```ts
theme: {
  label: string;
  panelLabel: string;
  modeLabel: string;
  modes: {
    light: string;
    dark: string;
    system: string;
  }
  schemeLabel: string;
  schemes: Record<ThemePalette, string>;
}
```

Exact EN values:

- `label`: `Theme`
- `panelLabel`: `Theme settings`
- `modeLabel`: `Mode`
- `modes.light`: `Light`
- `modes.dark`: `Dark`
- `modes.system`: `System`
- `schemeLabel`: `Color scheme`
- `schemes.bone`: `Bone & Forest`
- `schemes.grey`: `Graphite & Silver`
- `schemes.blueprint`: `Blueprint`
- `schemes.copper`: `Ink & Copper`

Exact PT values:

- `label`: `Tema`
- `panelLabel`: `Configurações de tema`
- `modeLabel`: `Modo`
- `modes.light`: `Claro`
- `modes.dark`: `Escuro`
- `modes.system`: `Sistema`
- `schemeLabel`: `Esquema de cores`
- `schemes.bone`: `Marfim e Floresta`
- `schemes.grey`: `Grafite e Prata`
- `schemes.blueprint`: `Blueprint`
- `schemes.copper`: `Tinta e Cobre`

`ThemePalette` is imported as a type from `../scripts/theme`.

### Header control — `src/components/Header.astro`

Keep the theme picker markup and script inside `Header.astro` (no separate component) so it reuses the existing bundled script lifecycle and Storybook script loading in `Header.stories.ts`.

Markup inside `.site-tools`, after the language switch:

```html
<div class="theme-picker">
  <button
    class="theme-trigger"
    type="button"
    aria-label="{t.theme.label}"
    title="{t.theme.label}"
    aria-haspopup="dialog"
    aria-expanded="false"
    aria-controls="{panelId}"
  >
    <!-- 14px inline SVG palette icon, stroke currentColor, aria-hidden, focusable="false" -->
  </button>
  <div class="theme-panel" id="{panelId}" role="dialog" aria-label="{t.theme.panelLabel}" hidden>
    <fieldset class="theme-group">
      <legend>{t.theme.modeLabel}</legend>
      <div class="theme-mode-options">
        <!-- label.theme-mode-option for light, dark, system; native radio name="theme-mode" -->
      </div>
    </fieldset>
    <fieldset class="theme-group">
      <legend>{t.theme.schemeLabel}</legend>
      <div class="theme-scheme-options">
        <!-- label.theme-scheme-option data-palette="..." for each palette;
             native radio name="theme-palette"; active-mode mini preview tile
             (span.theme-swatch) + localized name -->
      </div>
    </fieldset>
  </div>
</div>
```

- `panelId` is `theme-panel-${lang}-${Math.random().toString(36).slice(2, 8)}` for each rendered instance, to avoid duplicate IDs in Storybook docs.
- Default checked attributes in SSR markup: `theme-mode` → `system`; `theme-palette` → `bone`. The client script syncs them from root data attributes on init.
- Mode options are native radio inputs (`name="theme-mode"`, values `light`, `dark`, `system`) inside labels with the localized text. `.theme-mode-options` is a flex row of auto-sized options (`flex-wrap: wrap` only as an extreme-width fallback, `gap: 0.35rem`); each option is `flex: 1 1 auto` with `gap: 0.35rem`, `padding: 0.45rem 0.4rem`, and `white-space: nowrap`, and its label text overrides the shared `overflow-wrap: break-word` to `overflow-wrap: normal` so words are never split. At 320px in pt-BR all three labels (Claro / Escuro / Sistema) stay on one line.
- Scheme options are native radio inputs (`name="theme-palette"`, values `bone`, `grey`, `blueprint`, `copper` in that order) inside labels in a single-column list (`grid-template-columns: 1fr`) showing one active-mode mini preview tile (`span.theme-swatch`, `aria-hidden="true"`) and the localized scheme name. The tile is a `1.5rem` square with `2px` radius, `1px solid var(--line)` border, and `background: var(--swatch-bg)`; its `::before` is a text line (`top: 0.34rem`, `left: 0.3rem`, `width: 0.62rem`, `height: 2px`, radius `1px`, `background: var(--swatch-text)`) and its `::after` is an accent bar (`left: 0.3rem`, `right: 0.3rem`, `bottom: 0.3rem`, `height: 0.38rem`, radius `1px`, `background: var(--swatch-accent)`). Swatch colors come from CSS custom properties scoped per `[data-palette]` option, not inline styles.
- Per-palette swatch variables define light and dark bg/text/accent: `--swatch-light-bg`, `--swatch-light-text`, `--swatch-light-accent`, `--swatch-dark-bg`, `--swatch-dark-text`, `--swatch-dark-accent`:

  | Scheme    | Light bg  | Light text | Light accent | Dark bg   | Dark text | Dark accent |
  | --------- | --------- | ---------- | ------------ | --------- | --------- | ----------- |
  | Bone      | `#f3f1e8` | `#1f1e18`  | `#1f4a3a`    | `#1b1916` | `#ece7dc` | `#8fc0a9`   |
  | Grey      | `#f0f1f2` | `#1b1e20`  | `#363b3f`    | `#141618` | `#e6e9eb` | `#c0c7cc`   |
  | Blueprint | `#eef1f4` | `#15202b`  | `#1f4f80`    | `#12171d` | `#e6edf3` | `#8cb8e0`   |
  | Copper    | `#f3f0ea` | `#241f19`  | `#91431e`    | `#171513` | `#ebe6de` | `#e0a273`   |

  On `.theme-scheme-option`, `--swatch-bg`, `--swatch-text`, and `--swatch-accent` resolve from the light variables by default and from the dark variables under `:root[data-theme='dark'] .theme-scheme-option`, so the four tiles follow the active appearance mode. Switching Mode or the OS appearance in System mode updates all four tiles via the existing root `data-theme` change. Panel width/position, native radio visibility, labels, and keyboard behavior stay unchanged.

- Native radios stay visible (accent-colored) for clear accessibility; labels get an accent border/ring when their radio is checked via `:has(input:checked)`. Focus uses the global `:focus-visible` outline.
- Trigger keeps the old `.theme-toggle` geometry: `2.1rem × 1.7rem`, transparent background, `1px solid var(--line)` border, `999px` radius, `var(--text)` color; hover/focus-visible border-color becomes `var(--accent)`. Remove the old moon/sun SVG rules and `.theme-toggle` CSS.
- Panel: positioned absolutely relative to `.theme-picker { position: relative }`, top `calc(100% + 0.5rem)`, right `0`, width `min(19rem, calc(100vw - 2.5rem))`, max-height `calc(100vh - 6rem)` with `overflow-y: auto`, padding `1rem`, `background: var(--panel)`, `1px solid var(--line)`, `2px` radius, `color: var(--text)`, `box-shadow: var(--panel-shadow)`, `z-index: 60`. Hidden with `[hidden]`.
- Group styling: fieldsets reset border/margin/padding; legends mono `0.72rem`, uppercase, letter-spacing `0.08em`, `var(--muted)`, margin-bottom `0.5rem`; second group margin-top `1rem`. Option labels use mono/body text at `0.72–0.78rem`; borders `var(--line)`; selected border `var(--accent)`; panel background/hover states stay readable in both modes.
- Panel stays open while selecting options so visitors can compare schemes live; it closes on trigger click, outside pointerdown, or Escape (Escape returns focus to trigger).

Client script behavior (bundled `<script>` in `Header.astro`, imports from `../scripts/theme`):

- Queries every `.theme-picker` wrapper so multiple instances stay in sync.
- `syncControls()` reads `root.dataset.mode` and `root.dataset.palette` with normalizers, checks the matching radios, and sets each trigger's `aria-expanded` and panel `hidden` from open state.
- On trigger click: toggle the panel. On outside `pointerdown`: close open panels. On `keydown` Escape while open: close and focus the trigger.
- On mode radio change: set `root.dataset.mode = next`, set `root.dataset.theme = resolveTheme(next, matchMedia('(prefers-color-scheme: dark)').matches)`, write `vm-theme` in `try/catch`, sync controls.
- On palette radio change: set `root.dataset.palette = normalizePalette(next)`, write `vm-palette` in `try/catch`, sync controls.
- A `matchMedia('(prefers-color-scheme: dark)')` `change` listener updates `root.dataset.theme` when `root.dataset.mode === 'system'`.
- Initial sync runs immediately on script load; it never writes storage on init.

### Storybook

`.storybook/preview.ts`:

- Add a `palette` globalType toolbar with items `bone` (Bone & Forest), `grey` (Graphite & Silver), `blueprint` (Blueprint), `copper` (Ink & Copper); initial global `palette: 'bone'`.
- `beforeEach`: read `globals.theme` (`dark` → `dark`, otherwise `light`) and `globals.palette` (validate against the four, fallback `bone`); set `document.documentElement.dataset` `theme`, `mode` to the explicit theme, and `palette`; remove `vm-theme` and `vm-palette` from `localStorage` in `try/catch`.
- Keep the theme toolbar as Light/Dark for deterministic story matrices; System mode is exercised through Header interaction stories.

`src/components/story-helpers.ts`:

- Keep `darkGlobals` (`theme: 'dark'`).
- Update `expectDarkTheme()` for Bone dark: `root.dataset.theme === 'dark'`, `root.dataset.mode === 'dark'`, `root.dataset.palette === 'bone'`, `--bg` token `#1b1916`, body background `rgb(27, 25, 22)`.
- Add `paletteBg` map for all four schemes/modes and `expectPalette(palette, mode)` verifying `data-palette`, `--bg` custom property and computed body background. Exact values:

```ts
bone: { light: '#f3f1e8', dark: '#1b1916' };
grey: { light: '#f0f1f2', dark: '#141618' };
blueprint: { light: '#eef1f4', dark: '#12171d' };
copper: { light: '#f3f0ea', dark: '#171513' };
```

### Story and test updates

`src/components/Header.stories.ts` keeps its script-wait helpers and layout stories (English, Portuguese, Mobile, Tablet, Dark) with these changes:

- Remove `.theme-toggle` / moon / sun icon assumptions; layout helpers query `.theme-trigger` and `.theme-panel`.
- Replace `ThemeToggle` with theme-menu interaction stories covering:
  - **Default/open:** trigger labeled localized `Theme`, `aria-haspopup="dialog"`, `aria-expanded` toggles; panel `role="dialog"` labeled localized `Theme settings`; mode group has Light/Dark/System with System checked; scheme group has the four localized names in order Bone & Forest, Graphite & Silver, Blueprint, Ink & Copper with Bone & Forest checked, one `.theme-swatch` tile and no `.theme-swatch-half` per option; panel opens on click and trigger keeps focus/geometry; open panel stays within viewport and introduces no horizontal overflow on desktop and mobile (including 320px). Swatch variable assertions cover bg/text/accent in both light and dark.
  - **Keyboard/outside:** Escape closes and returns focus to trigger; outside pointerdown closes; Tab order reaches mode and scheme radios; native radio arrow keys change selection.
  - **Persistence/state:** selecting Dark sets `data-mode="dark"`, `data-theme="dark"`, `vm-theme="dark"`; selecting Light sets corresponding values; selecting System sets `data-mode="system"`, writes `vm-theme="system"`, and sets `data-theme` to the current `matchMedia` result; selecting each scheme updates `data-palette`, writes `vm-palette`, and applies that scheme's computed tokens. Mode changes and live System OS changes assert all four visible preview tiles switch their computed bg/text/accent colors with the active `data-theme`.
  - **All schemes × modes:** one story loops through the four palette radios in order `bone`, `grey`, `blueprint`, `copper` across Light/Dark modes, asserting `expectPalette(palette, mode)` (all 8 token blocks), scheme accent colors, and computed visible preview tile colors (tile background, `::before` text line, `::after` accent bar) for all four tiles across all 8 scheme×mode combinations.
  - **320px pt-BR mobile open:** a `lang: 'pt'` mobile story opens the panel at 320px and asserts the Claro / Escuro / Sistema labels each render single-line (no mid-word or two-line wrap), the three mode options share one row, scheme names stay single-line, options stay inside the panel, the panel stays within the viewport, and there is no horizontal overflow. Existing English mobile coverage remains.
  - **Palette toolbar:** one story with `globals: { ...darkGlobals, palette: 'copper' }` verifies Storybook palette global and dark copper tokens.
  - Keep `Dark` story using default Bone dark.
- `src/components/Header.test.ts`: update DOM assertions to expect the trigger and hidden dialog with localized labels, two fieldsets/legends, 3 mode radios (System checked), 4 scheme radios with Bone & Forest checked and one `.theme-swatch` / no `.theme-swatch-half` per option, no old toggle attributes. Both EN and PT.
- Update exact computed-color expectations in existing Dark stories for Bone dark defaults (and Bone defaults for light-only assertions):
  - `Hero.stories.ts`: terminal background `rgb(20, 18, 15)`.
  - `TerminalCard.stories.ts`: terminal background `rgb(20, 18, 15)`, text `rgb(236, 231, 220)`.
  - `Ticker.stories.ts`: accent `rgb(143, 192, 169)`.
  - `Work.stories.ts`: light focused row accent background `rgb(31, 74, 58)`, accent ink `rgb(248, 246, 238)`; dark focus accent `rgb(143, 192, 169)`, accent ink `rgb(19, 32, 27)`, muted `rgb(169, 161, 147)`; dark gallery background `rgb(20, 18, 15)`, text `rgb(236, 231, 220)`.
  - `Services.stories.ts`: dark panel `rgb(35, 31, 27)`, text `rgb(236, 231, 220)`.
  - `About.stories.ts`: dark panel `rgb(35, 31, 27)`, muted `rgb(169, 161, 147)`, text `rgb(236, 231, 220)`.
  - `Contact.stories.ts`: dark input/panel `rgb(35, 31, 27)`, accent `rgb(143, 192, 169)`, accent ink `rgb(19, 32, 27)`.
  - `Footer.stories.ts`: dark muted `rgb(169, 161, 147)`.
- New `src/scripts/theme.test.ts` (Vitest, happy-dom): normalizeMode/normalizePalette invalid & valid values (including the removed green-palette id normalizing to `bone`); resolveTheme explicit/system light/system dark; constants; evaluate `themeInitScript` with happy-dom `window.eval` using seeded `localStorage` and stubbed `matchMedia` and assert it sets `data-mode`, `data-theme`, and `data-palette` (valid values, invalid values normalized, and throwing `localStorage` falls back to light/Bone/Bone).

### Documentation updates

- Create this spec at `docs/skills/specs/2026-12-22-theme-system-design.md`.
- Update `docs/skills/specs/2026-12-21-portfolio-redesign-design.md`: replace the single B4/B2 color token table and theme script description with a link to this spec, mark `**Updated:** 2026-12-22`, and revise theme-related goals/behavior rows to mention the theme chooser.
- Update `README.md` overview line to describe the four schemes and Light/Dark/System theme chooser.

## Behavior inventory (replacing the current theme toggle)

| Old behavior                                                                                                         | New behavior                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| One sun/moon pill toggles light/dark; `vm-theme` stores `light` or `dark`; system preference only used when no value | One Theme pill opens a popover with Mode (Light/Dark/System) and Color scheme (4 options); `vm-theme` stores `light`, `dark`, or `system`; new `vm-palette` stores the scheme; System mode follows live OS changes |
| Head script duplicated in BaseLayout and 404 resolves only light/dark                                                | Both import shared `themeInitScript`; sets `data-mode`, `data-theme`, `data-palette` before paint                                                                                                                  |
| CSS has two token sets (Bone light, Graphite dark)                                                                   | CSS has 8 token sets (4 schemes × light/dark), default Bone & Forest light/dark (Bone & Forest, Graphite & Silver, Blueprint, Ink & Copper); `--backdrop` token replaces hardcoded gallery backdrop                |
| Storybook only has Light/Dark theme toolbar; color assertions use B4/B2 values                                       | Storybook adds Palette toolbar (4 schemes, Bone & Forest default); beforeEach sets dataset and clears both storage keys; color assertions use Bone defaults plus all-scheme assertions                             |
| Header test expects toggle button attributes and icons                                                               | Header test expects Theme trigger + hidden dialog, localized legends, 3 mode radios, 4 scheme radios with Bone & Forest default and one active-mode preview tile each (no `.theme-swatch-half`)                    |

## File changes

- `src/scripts/theme.ts` — new: storage keys, defaults, mode/palette types & normalizers, `resolveTheme`, `themeInitScript`.
- `src/scripts/theme.test.ts` — new: unit tests for theme helpers and init script.
- `src/styles/global.css` — replace `:root`/dark token blocks with 4 scheme × mode blocks (Bone & Forest default, Graphite & Silver, Blueprint, Ink & Copper), add `--backdrop`; replace `.theme-toggle` styles with `.theme-picker`/`.theme-trigger`/`.theme-panel`/group/option/swatch styles; unify `.btn-primary:hover`; use `var(--backdrop)` in gallery backdrop; remove old icon-moon/sun toggle rules.
- `src/components/Header.astro` — replace toggle button/SVG/script with Theme trigger + dialog with mode/scheme fieldset radio groups and client script for open/close/sync/persist/system listener.
- `src/content/site.ts` — import `ThemePalette`, replace `theme` shape with new localized labels/names; update both EN and PT entries.
- `src/layouts/BaseLayout.astro` — import `themeInitScript` and render `<script is:inline set:html={themeInitScript}></script>` in head.
- `src/pages/404.astro` — same shared init script in head.
- `.storybook/preview.ts` — add palette global/toolbar, update beforeEach dataset & storage clearing.
- `src/components/story-helpers.ts` — update `expectDarkTheme`; add `paletteBg`, `expectPalette`.
- `src/components/Header.stories.ts` — rewrite theme control tests for popover, mode/system, scheme switching, persistence, keyboard/outside click, mobile open panel, 320px pt-BR mobile open panel, palette globals, and active-mode preview tile colors across all scheme×mode combinations; keep layout stories.
- `src/components/Header.test.ts` — update markup/localization assertions, including one `.theme-swatch` and no `.theme-swatch-half` per scheme option.
- `src/components/Hero.stories.ts`, `TerminalCard.stories.ts`, `Ticker.stories.ts`, `Work.stories.ts`, `Services.stories.ts`, `About.stories.ts`, `Contact.stories.ts`, `Footer.stories.ts` — update dark color assertions to Bone defaults.
- `docs/skills/specs/2026-12-22-theme-system-design.md` — this spec.
- `docs/skills/specs/2026-12-21-portfolio-redesign-design.md` — point theme/token sections to this spec; mark Updated.
- `README.md` — document multi-theme feature.

## Risks

- **Eight token blocks**: selector order and specificity can silently mix schemes (e.g., a palette light block overriding dark tokens). Every dark block defines every token; the all-schemes story asserts `--bg` for all 8 combinations and `expectPalette` checks computed body background.
- **Exact color assertions** in nine story/helper files must change in lockstep with the new Bone default; run `npm test`, `npm run check`, `npm run build`, `npm run fmt:check`.
- **Existing visitors**: `vm-theme` light/dark remains valid and is preserved; no stored palette means the Bone & Forest default applies, so the light appearance keeps the original B4 Bone & Forest look and the dark appearance uses Bone & Forest dark (the old green-accented dark scheme is replaced by Graphite & Silver for visitors who select it). Stored `vm-palette` values from the removed green scheme now normalize to the `bone` default, as do all other invalid stored palette values.
- **No-flash script** lives in two Astro shells (BaseLayout, 404) but imports one exported string; verify built output includes the inline script in `dist/en/index.html`, `dist/pt/index.html`, and `dist/404.html`.
- **Active-mode preview specificity**: `--swatch-bg`, `--swatch-text`, and `--swatch-accent` default to light on `.theme-scheme-option` and switch to dark under `:root[data-theme='dark'] .theme-scheme-option`. Stories assert computed tile, `::before`, and `::after` colors for all 8 scheme×mode combinations and after live System OS changes.
- **Popover positioning** on small screens: panel uses viewport-bounded width and right alignment; mobile open stories verify bounds/no overflow and 320px pt-BR single-line mode labels and scheme names, while header layout stories keep the trigger at the old pill dimensions.
- **System mode** must respond to OS changes while open; pure resolver is unit-tested, and UI stories verify `data-mode="system"` + effective theme matches `matchMedia`; manual browser check with OS/emulated dark mode is part of verification.
- **LocalStorage failures** (private mode): every get/set is guarded; selections still apply for the session, persistence silently skipped.
- **Storybook IDs/accessibility**: unique panel ID per instance avoids duplicate IDs in docs; native radios and visible focus preserve axe a11y suite passing; `:has()` is supported in current browsers and fallback still shows native radio checked state.
- **Theme naming localization**: PT names are design labels; keep them in `site.ts` so copy stays typed and reviewable.

## Rejected alternatives

- **Flat list of 8 full themes replacing the mode toggle** — rejected; duplicates scheme metadata, makes the chooser long, and loses the clear separation between appearance mode and color scheme.
- **Keep sun/moon quick toggle plus a separate Theme button** — rejected by the product decision; header stays compact with one trigger, and System mode is unambiguous in one control.
- **Store only resolved light/dark instead of `system`** — rejected; can't show System selected or follow later OS theme changes.
- **Resolve System mode purely in CSS with media-query token duplicates** — rejected; doubles CSS blocks and complicates per-scheme selectors; resolving effective `data-theme` in JS keeps CSS token blocks simple, with Bone light as the no-JS fallback.
- **Separate `ThemePicker.astro` component** — rejected for this pass; keeping markup/script in `Header.astro` reuses existing script lifecycle and Storybook loading, avoiding a second component story file. A later extraction is straightforward if the header grows.
- **Keep B4/B2 as default and only add the chooser chrome** — rejected; the palette work already unified schemes and the chosen default is Bone & Forest.
- **Keep the earlier green-accented graphite scheme** — rejected; replaced by the monochrome **Graphite & Silver** scheme, while **Bone & Forest** stays the default.
- **Cross-tab sync via `storage` events** — deferred; out of scope for the first release.
