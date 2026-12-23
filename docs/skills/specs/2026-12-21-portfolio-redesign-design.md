# Portfolio Redesign — Design Spec

**Date:** 2026-12-21
**Updated:** 2026-12-23
**Status:** Proposed
**Tier:** 3 — project

## Problem

The Astro project is an empty starter. The current live portfolio (SvelteKit, `/Users/vitor/Dev/portfolio`) is a developer-focused single-screen portfolio with a project carousel and about/projects/contact pages. The goal is a new site built in this Astro project, aimed at **small businesses looking for a website or web app**, with a sober, technology-forward visual language chosen from the brainstorm mockups (originally **B2 · Graphite** as dark mode and **B4 · Bone & Forest** as light mode; the shipped theme model replaces B2 with the monochrome **Graphite & Silver** scheme and makes **Bone & Forest** the default, defined in `2026-12-22-theme-system-design.md`), combined into the shared Direction B layout (grid background, spec-sheet nav, terminal/status card, stack ticker, work rows).

## Goals

- Build a complete, static, bilingual (English / Portuguese) portfolio homepage on the Direction B layout.
- Ship four curated color schemes — **Bone & Forest** (default), **Graphite & Silver**, **Blueprint**, and **Ink & Copper** — each with light and dark tokens, chosen through a compact Theme popover with Light / Dark / System mode; follow the system preference when mode is System, persist mode (`vm-theme`) and scheme (`vm-palette`) separately in `localStorage`, and apply the stored theme before first paint with no flash of the wrong theme. See `2026-12-22-theme-system-design.md`.
- Speak to small-business visitors: plain-language hero, services section, real project history, low-friction contact form.
- Use real content: project data and social links sourced from the existing Directus instance, real short bio from the existing about content; all copy available in EN and PT.
- Keep the stack minimal: Astro static output, plain CSS, a few small vanilla scripts. No UI framework, no CSS framework, no icon library.

## Non-goals

- No CMS integration, no Directus SDK, no environment variables in this pass; content lives in a typed local module and can be wired to a CMS later.
- No CMS/admin, no blog, no analytics, no sitemap, no Open Graph image generation.
- No separate about/projects/contact pages; the homepage is a single long page with anchor sections (`#work`, `#services`, `#about`, `#contact`).
- No route-based active-section scroll spy, no view transitions, no animation library.
- No image gallery, carousel, or project detail pages.
- No self-hosted fonts; use Google Fonts CDN like the current portfolio.

## Design

### Visual system (Direction B structure; theme tokens defined in the theme system spec)

Layout structure comes from the Direction B mockup (`02-b-variations.html` in the visual companion session): faint square grid background, top bar with `vitor.misumi_` brand and `01_…` nav, two-column hero with large name and terminal card, full-bleed stack ticker, numbered work rows, then new sections for services, about, and contact.

**Fonts (Google Fonts, loaded in `<head>` via `<link>`):** Space Grotesk (400, 500, 600, 700) for display/headings/project titles, Inter (400, 500, 600, 700) for body, JetBrains Mono (400, 500, 700) for nav, labels, terminal, ticker, metadata. Fallback stacks: `'Space Grotesk', system-ui, sans-serif`, `'Inter', system-ui, sans-serif`, `'JetBrains Mono', ui-monospace, monospace`.

**Colors:** the original single light/dark token table (B4 Bone & Forest light, B2 Graphite dark) has been superseded. The current token architecture and theme model are defined in [`2026-12-22-theme-system-design.md`](2026-12-22-theme-system-design.md):

- Four color schemes — **Bone & Forest** (default), **Graphite & Silver**, **Blueprint**, and **Ink & Copper** — each with light and dark token sets.
- `document.documentElement` carries `data-palette` (`bone` | `grey` | `blueprint` | `copper`), `data-theme` (`light` | `dark`, the effective appearance), and `data-mode` (`light` | `dark` | `system`).
- Mode and scheme persist separately in `localStorage` as `vm-theme` and `vm-palette`; `System` mode resolves `data-theme` from `matchMedia('(prefers-color-scheme: dark)')`.
- The complete token tables, contrast ratios, `color-scheme` declarations, and the `--backdrop` token live in that spec, which is the source of truth for theming.

Body background remains `var(--bg)` plus `linear-gradient(var(--grid) 1px, transparent 1px)` and the same at 90deg, `background-size: 56px 56px`, color `var(--text)`, font Inter. The `.grid-glow` overlay follows the per-scheme glow tokens (`--grid-glow-rgb` / `--grid-lit-alpha`) defined in `2026-12-22-theme-system-design.md`.

**Scale and layout values:**

- Page container: `max-width: 1240px`, horizontal padding `clamp(1.25rem, 4vw, 3.5rem)`, centered.
- Section vertical rhythm: `padding-block: clamp(3.5rem, 7vw, 6rem)` with top border `1px solid var(--line)` between sections.
- Top bar: sticky (`position: sticky; top: 0; z-index: 50`), with a full-width `1px solid var(--line)` bottom border on `.site-header` (the inner container has none). At tablet/desktop (`>=760px`) the header inner container is a three-column grid, `grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items:center; column-gap: clamp(0.75rem, 2vw, 1.5rem); padding-block:1.25rem`: brand aligned left in column 1, navigation horizontally centered in column 2, and the language switch and theme picker right-aligned together in column 3. The language switch sits immediately left of the theme trigger with a `1rem` gap (`calc(2.1rem + 1rem)` from the right edge, accounting for the desktop trigger width `2.1rem`). On `<760px` it switches back to a single ~56px flex row (`min-height:calc(3.5rem - 1px); padding-block:0; gap:.75rem`, subtracting the 1px header border so the total header height stays 3.5rem, resetting the desktop grid placement and offset on the language switch): brand left, 44×44 theme trigger and menu toggle right; nav links (48px rows) and language links (44×44 hit areas) live in a `.site-menu` disclosure panel opened by `.menu-toggle` (`aria-expanded`, two-bar→X icon). The panel closes on link click, Escape (focus returns to the toggle), outside pointerdown, and when `(min-width: 760px)` matches; the menu and theme panel are mutually exclusive. Theme option rows are at least 44px tall on mobile.
- Brand: JetBrains Mono 700, `1.1rem`, `vitor` + accent `.` + `misumi` + blinking accent block cursor (`0.5rem × 1rem`, `animation: blink 1.1s steps(1) infinite; @keyframes blink { 50% { opacity: 0 } }`).
- Nav links: JetBrains Mono `0.9rem`, muted; active/hover text `var(--text)`, hover prefix `▸ ` in accent (via `::before`, aria-hidden effect is decorative). Links: `01_work` → `#work`, `02_services` → `#services`, `03_about` → `#about`, `04_contact` → `#contact` (labels localized in content: `01_trabalhos`, `02_servicos`, `03_sobre`, `04_contato`).
- Right tools: language links `EN / PT` separated by muted `/` (active language `aria-current="page"` in `var(--accent)`), placed immediately left of the compact square Theme trigger with a `1rem` gap; the trigger button (`border:1px solid var(--line); border-radius:2px; width:2.1rem; height:1.7rem`, ~33.6×27.2px desktop, 44×44px mobile) has a 14px inline SVG palette icon (`currentColor`) that opens the theme popover for Light / Dark / System mode and the four color schemes (see `2026-12-22-theme-system-design.md`).
- Hero: two-column grid `grid-template-columns: 1.08fr 0.92fr; gap: clamp(2rem, 5vw, 4.5rem); align-items:center; padding-block: clamp(3rem, 6vw, 5rem)`. Below `960px`: single column, terminal card after copy.
  - Tag: JetBrains Mono `0.8rem`, letter-spacing `.1em`, accent, `margin-bottom: 1.25rem`.
  - H1: Space Grotesk 700, `clamp(3.25rem, 9vw, 6.75rem)`, line-height `.88`, letter-spacing `-.04em`, uppercase, two lines `VITOR` / `MISUMI` followed by accent `_`. No top margin.
  - Lead: Inter `clamp(1rem, 1.4vw, 1.15rem)`, line-height 1.55, muted, `max-width: 34ch`, margin-top `1.5rem`.
  - Buttons row: flex gap `.75rem`, wrap, margin-top `1.75rem`; mono `0.85rem` weight 700. Primary: accent bg, accent-ink text, padding `.85rem 1.3rem`, no radius (2px). Secondary: transparent, `1px solid var(--line)`, text color, same padding. Hover: primary `filter: brightness(1.06)` for all themes; secondary border-color accent.
- Terminal card: panel bg `var(--term-bg)`, `1px solid var(--term-border)`, `box-shadow: 0 0 0 4px var(--term-glow), var(--panel-shadow)`, font JetBrains Mono `clamp(.72rem, 1.05vw, .85rem)`. Header row: `● ● ●` in accent (aria-hidden), path `~/studio` in muted, padding `.7rem 1rem`, bottom border. Body: padding `1rem 1.1rem 1.2rem`, line-height 1.65; prompt `$` in accent, outputs in muted with `padding-left: 1.5rem`, `● available…` line with `●` in accent, `overflow-wrap: anywhere`.
- Ticker: full-bleed strip with top and bottom `1px solid var(--line)`, padding `.85rem 0`, JetBrains Mono `0.8rem` letter-spacing `.1em`, uppercase tech names separated by muted `/`; duplicate the list inside a flex track animated `transform: translateX(-50%)` over `45s linear infinite`; wrapper `overflow:hidden`. `@media (prefers-reduced-motion: reduce)` disables animation and cursor blink. Items: `ASTRO / SVELTE / TYPESCRIPT / JAVASCRIPT / TAILWIND CSS / DIRECTUS / SUPABASE / POSTGRESQL / PYTHON / FIGMA`.
- Section heading pattern: mono label (`01_work` etc.) accent, `0.78rem`, letter-spacing `.1em`; followed by Space Grotesk 600 `clamp(1.75rem, 3.2vw, 2.5rem)` title, letter-spacing `-.02em`; optional muted Inter intro below; section header row uses `display:flex; justify-content:space-between; align-items:baseline` for label and range/year metadata.
- Work list: rows as CSS grid `grid-template-columns: 3.5rem minmax(0, 1fr) minmax(8rem, 14rem) 4.5rem 1.75rem`, `align-items:center`, gap `1rem`, padding `1.05rem .75rem`, `border-bottom:1px solid var(--line)`, first row `border-top:1px solid var(--line)`. Columns: index mono `0.75rem` accent; title Space Grotesk 600 `clamp(1.2rem, 2.1vw, 1.65rem)` with muted Inter `0.85rem` description line below (max 2 lines); category mono `0.78rem` muted; year mono `0.8rem` right-aligned muted; arrow `↗` right-aligned text color for linked projects, hidden/invisible for unlinked. Linked rows are `<a href target="_blank" rel="noopener">`; unlinked rows are `<article>`/`<div>`. First row has featured class by default (accent bg, accent-ink text, padding-inline `.9rem`); linked rows reverse to that same accent state on `:hover`/`:focus-visible`. All children inherit color within featured/hover states. Below `760px`: grid becomes `2.5rem minmax(0,1fr) 3.25rem 1.5rem`, category moves under description or hidden (spec: hide category column, keep in DOM as visually-hidden? simpler: `display:none` at mobile is acceptable because category is metadata; the implementation hides the category column below 760px).
- Services: section band with a faint accent tint (`linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--accent) 4%, transparent) 10%, color-mix(in srgb, var(--accent) 4%, transparent) 90%, transparent 100%)`); section head row shows the label and a derived range (`S.01 — S.03`, em dash, from first/last service ids). Three equal spec-sheet cards in `grid-template-columns: repeat(3, minmax(0,1fr)); gap: 1rem` (1 column below `860px`). Card: panel bg, `1px solid var(--line)`, padding `1.3rem 1.5rem 1.35rem`, 2px radius, flex column, `position: relative`, `0.2s ease` transitions on background/border; top row holds a `2.5rem` square icon tile (`--bg` fill, line border, accent icon, inline 1.5-stroke SVG mapped by service id: S.01 browser window with three header dots, S.02 four dashboard tiles, S.03 refresh arc, neutral fallback for unknown ids) and mono accent id (`0.78rem`, letter-spacing `.1em`); title Space Grotesk 600 `1.4rem` margin `.95rem 0 .45rem`; summary Inter `0.92rem` muted line-height 1.55; ruled spec list mono `0.78rem` with top rule, `li + li` hairline, `padding-block: .55rem`, last row `padding-bottom: .1rem`, `+` accent prefix, margin-top `1.05rem`, margin-bottom `1rem`; footer link (`href="#contact"`) showing localized `cta` plus visually-hidden `— {service.title}`, arrow `→` accent, top rule, `margin-top: auto`, and stretched `::after` overlay making the whole card clickable. Hover/focus-within: card bg `color-mix(in srgb, var(--accent) 4%, var(--panel))`, border `color-mix(in srgb, var(--accent) 45%, var(--line))`, icon tile filled `var(--accent)` with `var(--accent-ink)` icon/border, link `var(--accent)`, arrow `translateX(2px)`; `:focus-within` outline `2px solid var(--accent)` offset `3px`; `.service-link:focus-visible` outline none. Looping icon animations only under `@media (prefers-reduced-motion: no-preference)` while hovered/focus-within: dots `service-dot 1.6s ease-in-out infinite` with `.26s`/`.52s` delays (opacity `.25`↔`1`), dashboard tiles `2.6s ease-in-out infinite` with long `scaleY(1→0.5556)` and short `scaleY(1→1.8)` keyframes anchored top/bottom (`transform-box: fill-box`, `vector-effect: non-scaling-stroke`), refresh `service-spin 4s linear infinite` with `transform-origin: 12px 12px`. Reduced-motion block disables transitions and resets arrow transform to none.
- About: two-column grid `1fr 1fr` gap `clamp(2rem, 5vw, 4rem)` (single column below `860px`). Left: heading pattern + 2 paragraphs Inter `1rem`, muted, line-height 1.7, max-width 56ch. Right: a panel card (`--panel`, border, padding `1.5rem`, mono `0.8rem`) with 4 fact rows separated by `1px solid var(--line)`: `role` / `location` / `languages` / `stack` (labels muted, values text). Exact localized values in content section.
- Contact: two equal-height headerless panel cards in a two-column grid `1.55fr 1fr`, gap `1.25rem`, `align-items: stretch`; single column below `860px` (form card then direct card, shared left edge). Cards (`.contact-form`, `.contact-aside`): `var(--panel)` fill, `1px solid var(--line)`, 2px radius, `1.5rem` padding, flex column, `min-width: 0`; no card header strips. Form card: flex column gap `1rem`. Name and Email share a `.form-row` two-column grid (`repeat(2, minmax(0, 1fr))`, gap `1rem`), collapsing to one column below `600px`; Message full width; `.form-field` stacks label and control with `.45rem` gap. Labels mono `0.78rem` uppercase, letter-spacing `.08em`, muted. Inputs/textarea (`.form-input`): body font `0.95rem`, line-height 1.6, background `var(--bg)` (recessed on the panel card), `1px solid var(--line)`, 2px radius, padding `.75rem .85rem`, color text, muted placeholder, focus border accent (global accent `:focus-visible` outline kept); textarea rows 5, resize vertical. Form footer `.contact-actions`: flex column, `align-items: flex-start`, gap `.55rem`, `margin-top: auto`; holds the submit button then the live status paragraph. Submit button `.contact-submit` styled like hero primary, `cursor:pointer`, intrinsic width start-aligned (`align-self: flex-start`) on desktop/tablet, stretching full width below `760px`; disabled submit uses `opacity: .7`, `cursor: wait`. Status `p.contact-status` (`role="status" aria-live="polite"`, `min-height: 1.2em`, mono `0.8rem`, line-height 1.5, accent; `.is-error` uses the `--error` token defined per scheme and mode in `2026-12-22-theme-system-design.md`) sits directly under the submit button inside the form card. Direct card `.contact-aside`: flex column gap `1rem`; note paragraph at top (body `0.95rem`, line-height 1.7, muted); GitHub and LinkedIn keep the existing quiet inline-link styling inside `nav.contact-socials`: flex wrap, items centered (`align-items: center`), gap `.1rem 1.4rem`, `margin-top: auto` pinned to the bottom on desktop and reset to `0` below `860px`; each `.contact-social` is an inline-flex link, gap `.35rem`, `min-height: 2.75rem`, transparent and borderless, mono `0.82rem`, text color, accent `↗` arrow (`.contact-social-arrow`); hover/focus-visible turns the link accent with only the label underlined (`.contact-social-label`, `text-underline-offset: .38em`, 1px accent).
- Footer: border-top line, container flex justify-between wrap, mono `0.78rem` muted: brand, `© {year} Vitor Misumi`, social links (GitHub, LinkedIn), `back to top ↑` → `#top`.
- Focus styles global: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`. `html { scroll-behavior: smooth; }` disabled under reduced motion. `.skip-link` visually hidden until focused.

### Routes and behavior

- static output (Astro default), trailing slash links (`/en/`, `/pt/`).
- `src/pages/index.astro`: static HTML redirect to `/en/` via `<meta http-equiv="refresh" content="0;url=/en/">` plus `<link rel="canonical" href="/en/">` and a fallback anchor. No layout/JS.
- `src/pages/[lang]/index.astro`: `getStaticPaths()` returns `{ params: { lang: 'en' } }` and `{ params: { lang: 'pt' } }`; validates lang is `'en' | 'pt'` (404 otherwise), renders `BaseLayout` with sections in order: Header (inside layout), Hero + Terminal, Ticker, Work, Services, About, Contact, Footer (inside layout). Sets `<html lang="en">` or `pt-BR` via layout prop.
- `src/pages/404.astro`: minimal styled page using BaseLayout-like head? Simpler standalone HTML with same fonts/tokens link to `/en/` and message "Page not found" / link home. Keep unstyled-ish but with CSS import and a centered block.
- **Theme init script and theme picker:** `BaseLayout.astro` and `404.astro` render the shared, imported `themeInitScript` (`src/scripts/theme.ts`) inline in `<head>` before styles; it reads `vm-theme` (`light` | `dark` | `system`) and `vm-palette` (`bone` | `grey` | `blueprint` | `copper`) from `localStorage`, defaults to `system` mode and `bone`, resolves `data-theme` from `matchMedia('(prefers-color-scheme: dark)')` when mode is `system`, and sets `data-mode`, `data-theme`, and `data-palette` on `document.documentElement` (with a `light` / `bone` fallback). The Header theme picker script handles the Theme popover, persists mode and palette separately, and follows live OS appearance changes while mode is `system`. Full behavior, markup, selectors, copy, and tests are specified in `2026-12-22-theme-system-design.md`.
- **Contact form script (bundled `<script>` in Contact component):** Netlify Forms markup: `<form name="contact-${lang}" method="POST" data-netlify="true" netlify-honeypot="bot-field">` (`contact-en` / `contact-pt`), hidden `form-name` input matching the form name, hidden `subject` = `New project inquiry — vitormisumi.com`, and hidden `bot-field` honeypot input. Intercept `submit`, prevent default, set status to sending text, `fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })`. On `response.ok` show success status and `form.reset()`; on non-2xx or network error show error status. Disable submit button while sending and re-enable in `finally`. Netlify detects the static form at deploy time; form detection must be enabled in the Netlify UI, and submission notifications are configured under Forms > Submission notifications. Local dev cannot deliver submissions, so a live test submission after deploy is required.
- Language links: EN → `/en/`, PT → `/pt/` (hash not preserved across language switch; acceptable).
- No JS required for content; only the theme picker and form enhancement are JS.

### Content model (`src/content/site.ts`)

Exports:

```ts
export type Lang = 'en' | 'pt';
export interface Project { id: number; title: string; description: string; category: string; period: string; year: string; link?: string; }
export interface Service { id: string; title: string; summary: string; items: string[]; }
export interface SiteContent { ... } // per-language strings below
export const content: Record<Lang, SiteContent>;
export const langs: Lang[] = ['en', 'pt'];
```

`SiteContent` fields: `meta { title, description }`, `nav { work, services, about, contact, skip, langLabel, navLabel }`, `theme { label, panelLabel, modeLabel, modes: { light, dark, system }, schemeLabel, schemes: Record<ThemePalette, string> }`, `hero { tag, name, lead, ctaPrimary, ctaSecondary }`, `terminal { path, whoami, whoamiOut, catCmd, servicesJson, statusCmd, statusOut }`, `ticker: string[]`, `work { label, title, intro, range }`, `services { label, title, intro, cta, items: Service[] }`, `about { label, title, paragraphs: string[], facts: { role: [label, value]; location: ...; languages: ...; stack: ... } }` (implement as `facts: { label: string; value: string }[]`), `contact { label, title, intro, note, form: { name, email, message, namePlaceholder, emailPlaceholder, messagePlaceholder, submit, sending, success, error }, socialsLabel }`, `footer { rights, backToTop }`, `projects: Project[]`.

Exact per-language values:

**EN**

- meta.title: `Vitor Misumi — Web design & development for small businesses`; meta.description: `Freelance web developer building fast, reliable websites and web apps for small businesses. Based in Brazil, working in English and Portuguese.`
- nav: work `01_work`, services `02_services`, about `03_about`, contact `04_contact`, skip `Skip to content`, langLabel `Language`, navLabel `Main navigation`.
- theme: label `Theme`; panelLabel `Theme settings`; modeLabel `Mode`; modes.light `Light`, modes.dark `Dark`, modes.system `System`; schemeLabel `Color scheme`; schemes.bone `Bone & Forest`, schemes.grey `Graphite & Silver`, schemes.blueprint `Blueprint`, schemes.copper `Ink & Copper`.
- hero: tag `/// WEB DESIGN & DEVELOPMENT`; name `VITOR MISUMI`; lead `I help small businesses turn ideas into fast, reliable websites and web apps — from first sketch to launch.`; ctaPrimary `Start a project ↓`; ctaSecondary `See recent work`.
- terminal: path `~/studio`; whoami `whoami`; whoamiOut `vitor misumi — web developer`; catCmd `cat services.json`; servicesJson `{ "websites": "fast & easy to update", "web_apps": "built around your workflow", "cms": "Directus" }`; statusCmd `status`; statusOut `available for new projects`.
- work: label `01_work`; title `Selected work`; intro `Recent websites, apps and internal systems built for small and medium businesses.`; range `2022 — 2026`.
- services: label `02_services`; title `What I can build for your business`; intro `Straightforward help, from a simple website to a custom tool that runs your day-to-day.`; cta `Start a project`; items:
  - `S.01` Websites — `Fast, easy-to-update sites that look sharp on every screen and turn visitors into customers.` — [`Design & build`, `Content management (CMS)`, `SEO basics & analytics`]
  - `S.02` Web apps — `Custom tools shaped around how your business actually works — dashboards, booking, internal systems.` — [`Dashboards & reports`, `Internal management systems`, `Integrations (payments, cloud, etc.)`]
  - `S.03` Care & evolution — `Updates, new features, performance and accessibility improvements after launch.` — [`Ongoing updates`, `Performance & accessibility`, `New pages & features`]
- about: label `03_about`; title `Modern stack, direct communication.`; paragraphs:
  1. `I'm Vitor Misumi, a freelance web developer based in Brazil. My path into tech is not the most common: after almost 15 years working in sports — including five and a half years as a performance analyst at Corinthians — I moved into programming at the end of 2022.`
  2. `What drew me in was the process of building something from scratch. Today I use that same care and discipline to build websites, web apps and internal systems for small businesses. I work in English and Portuguese, communicate directly, and keep every project practical and easy to maintain.`
     facts: `Role` / `Freelance web developer`; `Location` / `Brazil — working remotely`; `Languages` / `English, Portuguese`; `Stack` / `Astro, Svelte, TypeScript, Directus`.
- contact: label `04_contact`; title `Let's build something.`; intro `Tell me a little about your business and what you have in mind.`; note `Prefer a direct message? Reach out on GitHub or LinkedIn.`; form: name `Name`, email `Email`, message `Message`, namePlaceholder `Your name`, emailPlaceholder `you@email.com`, messagePlaceholder `What are you looking to build?`, submit `Send message`, sending `Sending…`, success `Message sent! I'll get back to you soon.`, error `Something went wrong. Please try again or reach out on LinkedIn.`; socialsLabel `Social profiles`.
- footer: rights `© 2026 Vitor Misumi` (year rendered dynamically as current build year), backToTop `Back to top ↑`.

**PT**

- meta.title: `Vitor Misumi — Design e desenvolvimento web para pequenos negócios`; meta.description: `Desenvolvedor web freelancer criando websites e aplicativos web rápidos e confiáveis para pequenos negócios. Base no Brasil, atendimento em inglês e português.`
- nav: work `01_trabalhos`, services `02_servicos`, about `03_sobre`, contact `04_contato`, skip `Pular para o conteúdo`, langLabel `Idioma`, navLabel `Navegação principal`.
- theme: label `Tema`; panelLabel `Configurações de tema`; modeLabel `Modo`; modes.light `Claro`, modes.dark `Escuro`, modes.system `Sistema`; schemeLabel `Esquema de cores`; schemes.bone `Marfim e Floresta`, schemes.grey `Grafite e Prata`, schemes.blueprint `Blueprint`, schemes.copper `Tinta e Cobre`.
- hero: tag `/// DESIGN E DESENVOLVIMENTO WEB`; name `VITOR MISUMI`; lead `Ajudo pequenos negócios a transformar ideias em websites e aplicativos web rápidos e confiáveis — do primeiro rascunho ao lançamento.`; ctaPrimary `Iniciar um projeto ↓`; ctaSecondary `Ver trabalhos recentes`.
- terminal: path `~/studio`; whoami `whoami`; whoamiOut `vitor misumi — desenvolvedor web`; catCmd `cat services.json`; servicesJson `{ "websites": "rápidos e fáceis de atualizar", "web_apps": "feitos para o seu fluxo de trabalho", "cms": "Directus" }`; statusCmd `status`; statusOut `disponível para novos projetos`.
- work: label `01_trabalhos`; title `Trabalhos selecionados`; intro `Websites, aplicativos e sistemas internos recentes para pequenos e médios negócios.`; range `2022 — 2026`.
- services: label `02_servicos`; title `O que posso construir para o seu negócio`; intro `Ajuda direta, de um site simples a uma ferramenta personalizada que roda o seu dia a dia.`; cta `Iniciar um projeto`; items:
  - `S.01` Websites — `Sites rápidos e fáceis de atualizar, bonitos em qualquer tela e que transformam visitantes em clientes.` — [`Design e desenvolvimento`, `Gestão de conteúdo (CMS)`, `SEO básico e analytics`]
  - `S.02` Aplicativos web — `Ferramentas sob medida para o jeito que o seu negócio funciona — dashboards, agendamentos, sistemas internos.` — [`Dashboards e relatórios`, `Sistemas internos de gestão`, `Integrações (pagamentos, nuvem etc.)`]
  - `S.03` Manutenção e evolução — `Atualizações, novas funcionalidades e melhorias de desempenho e acessibilidade após o lançamento.` — [`Atualizações contínuas`, `Desempenho e acessibilidade`, `Novas páginas e funcionalidades`]
- about: label `03_sobre`; title `Tecnologia moderna, comunicação direta.`; paragraphs:
  1. `Sou Vitor Misumi, desenvolvedor web freelancer no Brasil. Meu caminho até a tecnologia não é dos mais comuns: depois de quase 15 anos trabalhando no esporte — incluindo cinco anos e meio como analista de desempenho no Corinthians — passei a me dedicar à programação no final de 2022.`
  2. `O que me atraiu foi o processo de construir algo do zero. Hoje uso esse mesmo cuidado e disciplina para desenvolver websites, aplicativos web e sistemas internos para pequenos negócios. Trabalho em inglês e português, com comunicação direta e projetos práticos e fáceis de manter.`
     facts: `Atuação` / `Desenvolvedor web freelancer`; `Localização` / `Brasil — trabalho remoto`; `Idiomas` / `Inglês, português`; `Stack` / `Astro, Svelte, TypeScript, Directus`.
- contact: label `04_contato`; title `Vamos construir algo?`; intro `Conte um pouco sobre o seu negócio e o que você tem em mente.`; note `Prefere uma mensagem direta? Fale comigo pelo GitHub ou LinkedIn.`; form: name `Nome`, email `Email`, message `Mensagem`, namePlaceholder `Seu nome`, emailPlaceholder `voce@email.com`, messagePlaceholder `O que você quer construir?`, submit `Enviar mensagem`, sending `Enviando…`, success `Mensagem enviada! Respondo em breve.`, error `Algo deu errado. Tente novamente ou fale comigo pelo LinkedIn.`; socialsLabel `Redes profissionais`.
- footer: rights `© 2026 Vitor Misumi` (dynamic year), backToTop `Voltar ao topo ↑`.

**Projects (same data both languages, localized titles/descriptions/categories/periods; order newest first):**

| id  | EN title / description / category / period                                                                                                                               | PT title / description / category / period                                                                                                                                          | link                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 9   | ERP Climatizar · `Management system for the engineering company Climatizar Engenharia Térmica e Automação.` · `Web app · ERP` · `Feb — Jul 2026`                         | ERP Climatizar · `Sistema de gestão para a empresa de engenharia Climatizar Engenharia Térmica e Automação.` · `Aplicativo web · ERP` · `Fev — Jul 2026`                            | none                                |
| 8   | Planenrac ERP · `Internal management system covering projects, proposals, contacts and finances.` · `Web app · ERP` · `Nov 2024 — Aug 2025`                              | ERP Planenrac · `Sistema de gestão interna com controle de projetos, propostas, contatos e financeiro.` · `Aplicativo web · ERP` · `Nov 2024 — Ago 2025`                            | none                                |
| 7   | E-Commerce Maria Bonita · `Online jewelry and semi-jewelry store aimed at the Italian public.` · `E-commerce` · `Oct 2024 — Apr 2025`                                    | E-Commerce Maria Bonita · `Loja de joias e semijoias online voltada para o público italiano.` · `E-commerce` · `Out 2024 — Abr 2025`                                                | `https://maria-bonita.it/`          |
| 3   | Alexandre Martins · `App for the Alexandre Martins studio to register training sessions, health forms and physical tests of athletes.` · `Mobile app` · `Mar — Jul 2024` | Alexandre Martins · `Aplicativo do estúdio Alexandre Martins para cadastro de treinos, formulários de saúde e testes físicos dos atletas.` · `Aplicativo mobile` · `Mar — Jul 2024` | none                                |
| 5   | FlowClock · `Time management app using the Flowtime technique.` · `Web app` · `Jul 2023 — Feb 2024`                                                                      | FlowClock · `Aplicativo para gestão de tempo utilizando a técnica Flowtime.` · `Aplicativo web` · `Jul 2023 — Fev 2024`                                                             | none                                |
| 4   | Planenrac Website · `Website for Planenrac Engenharia Térmica.` · `Website` · `May — Jul 2023`                                                                           | Website Planenrac · `Website da Planenrac Engenharia Térmica.` · `Website` · `Mai — Jul 2023`                                                                                       | `https://www.planenrac.com.br`      |
| 6   | Dashboard · `Dashboard for the online course The Final Third in Football.` · `Data dashboard` · `Jul — Aug 2022`                                                         | Dashboard · `Dashboard do curso O Terço Final no Futebol.` · `Dashboard de dados` · `Jul — Ago 2022`                                                                                | `https://tercofinal.streamlit.app/` |

Year column derived from `period` end year or explicit `year` field: 2026, 2025, 2025, 2024, 2024, 2023, 2022. Projects are sourced from the public Directus API (`https://directus.vitormisumi.com/items/projects`) and hard-coded here.

**Socials (both languages):** GitHub `https://github.com/vitormisumi`, LinkedIn `https://www.linkedin.com/in/vitormisumi`.

## Behavior inventory (replacing the current starter and the old portfolio)

| Old behavior (Svelte portfolio / starter)                               | New behavior                                                                                                                                                                                            |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` shows starter heading                                               | `/` redirects to `/en/`                                                                                                                                                                                 |
| `/pt`, `/en` routes with layout data from Directus at runtime           | Static `/pt/` and `/en/` pages built from local `site.ts`; no Directus calls at runtime                                                                                                                 |
| Home hero with profile image + project carousel, 1.5–4s intro animation | Static two-column hero + terminal card, no entrance animation                                                                                                                                           |
| Separate `/about`, `/projects`, `/contact` pages                        | Single-page anchored sections `#work`, `#services`, `#about`, `#contact`                                                                                                                                |
| Dark/light toggle via mode-watcher                                      | Theme popover with Light/Dark/System mode and four color schemes (Bone & Forest default); `data-mode`/`data-theme`/`data-palette` + `localStorage` (`vm-theme`, `vm-palette`) + system default; no FOUC |
| PT/EN toggle                                                            | EN/PT links in top bar                                                                                                                                                                                  |
| Infinite tech icon marquee in footer                                    | Text stack ticker below hero, CSS marquee, reduced-motion aware                                                                                                                                         |
| Contact form via third-party API redirect/status                        | Netlify Forms (`data-netlify="true"`) AJAX submit with inline status and form reset                                                                                                                     |
| ─ (no 404 custom)                                                       | Styled `404.astro`                                                                                                                                                                                      |

## File changes

- `src/styles/global.css` — new: tokens, reset, typography, layout utility classes, component styles (single global stylesheet; components mostly semantic class names).
- `src/content/site.ts` — new: typed bilingual content, projects, socials.
- `src/layouts/BaseLayout.astro` — new: HTML shell, head meta/fonts/shared theme init script (`themeInitScript` from `src/scripts/theme.ts`), skip link, Header/Footer, props `{ lang, title, description }`.
- `src/scripts/theme.ts` — new: shared theme module (storage keys, defaults, mode/palette normalizers, `resolveTheme`, `themeInitScript`).
- `src/components/Header.astro` — new: brand, nav, language links, theme picker popover + script.
- `src/components/Hero.astro` — new: tag, h1, lead, CTAs, slot for `TerminalCard`.
- `src/components/TerminalCard.astro` — new: terminal/status card.
- `src/components/Ticker.astro` — new: marquee.
- `src/components/Work.astro` — new: work list rows.
- `src/components/Services.astro` — new: service cards.
- `src/components/About.astro` — new: bio + facts panel.
- `src/components/Contact.astro` — new: socials + Netlify Forms form + script.
- `src/components/Footer.astro` — new: footer.
- `src/pages/index.astro` — replace starter with static redirect to `/en/`.
- `src/pages/[lang]/index.astro` — new: bilingual route generating both pages.
- `src/pages/404.astro` — new: minimal 404; includes the shared theme init script.
- `package.json` — add script `"check": "astro check"`, devDependencies `@astrojs/check` and `typescript`; install dependencies (`npm install`).
- `.gitignore` — add `.skills/` (visual companion artifacts).
- `README.md` — replace starter README with brief project overview and commands (`npm run dev`, `npm run build`, `npm run check`, `npm run preview`), plus a Netlify Forms setup note (form detection enabled in Netlify; notifications under Forms > Submission notifications).

## Risks

- Google Fonts loaded from CDN: offline dev shows fallback fonts; acceptable (matches old portfolio).
- Netlify Forms requires form detection to be enabled in the Netlify UI and submission notifications configured under Forms > Submission notifications; local dev cannot deliver submissions, so a live test submission after deploy is required. Spam protection relies on Netlify spam filtering + `bot-field` honeypot.
- Astro 7 APIs (`getStaticPaths`, static pages, scoped/global CSS import) — Context7 quota was exceeded during design, so APIs were not re-verified there; implementation must confirm with `npm run build` and `npm run check`. If Astro 7 changed something, follow build errors and Astro docs.
- No automated test suite existed when this spec was written; verification relied on `astro check`, production build, and DOM assertions against built HTML plus manual browser check of the theme picker and form states. The theme system spec adds automated tests for the theme chooser.
- Long PT strings in terminal card could overflow; addressed with `overflow-wrap: anywhere` and container width.
- Small-screen nav wrapping; covered by spec breakpoint and must be checked in browser.

## Rejected alternatives

- **Editorial Index (A), Signal Poster (C), Calm Case-Study (D)** — user preferred B's technical/developer character; A/C/D rejected in brainstorm.
- **B1 Blueprint / B3 Ink & Copper** — rejected at the time in favour of B2 and B4; all four palettes later returned as selectable color schemes in `2026-12-22-theme-system-design.md`.
- **Light-only or dark-only** — combining a light and a dark scheme gives both preferences a home and matches the existing site's theme toggle; now expanded to four schemes with Light/Dark/System mode in `2026-12-22-theme-system-design.md`.
- **Dark-only default** — light default (with system preference override) is more sober/approachable for small-business visitors arriving in daylight; system dark preference still gets a dark scheme immediately. The theme system spec defaults to System mode and Bone & Forest.
- **Separate routes per page (like old Svelte site)** — scope and small-business pitch favor a single scannable homepage; separate pages can be added later.
- **Directus SDK at runtime/build** — adds dependency and build-time network coupling; local typed content is enough for v1 and easy to replace later.
- **Svelte/Tailwind integration in Astro** — no interactive island complexity needed; plain Astro + CSS + tiny scripts keeps the stack small.
- **Hamburger mobile menu JS** — unnecessary; wrapped/scrollable nav is simpler and keyboard accessible.
