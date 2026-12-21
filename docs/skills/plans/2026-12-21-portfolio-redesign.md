# Portfolio Redesign — Implementation Plan

**Date:** 2026-12-21
**Spec:** `docs/skills/specs/2026-12-21-portfolio-redesign-design.md`

Six tasks. Complete tasks in order; each task ends with its tests run and output observed before moving on. All commands run from the repo root.

---

## Task 1 — Tooling and bilingual content module

**Files**
- `package.json` — add `"check": "astro check"` script; devDependencies `@astrojs/check`, `typescript`.
- `.gitignore` — append `.skills/`.
- `README.md` — replace starter text with brief project overview (new portfolio for Vitor Misumi, Astro static, EN/PT, light B4/dark B2) and commands (`npm install`, `npm run dev`, `npm run build`, `npm run check`, `npm run preview`).
- `src/content/site.ts` — new typed content module exactly as specified in the spec's **Content model** section.

**Interfaces**
- Consumes: nothing.
- Produces: `Lang`, `Project`, `Service`, `SiteContent` types; `content: Record<Lang, SiteContent>`; `langs: Lang[]` (`['en', 'pt']`); `socials: { github: string; linkedin: string }`.

**Steps**
1. Add dependencies/script via `npm install -D @astrojs/check typescript` and edit `package.json` script.
2. Add `.skills/` to `.gitignore`, rewrite `README.md`.
3. Create `src/content/site.ts` with the exact EN/PT strings, 7 projects, services, facts, socials from the spec.

**Tests**
- `npm run check` exits 0 (starter `src/pages/index.astro` plus new TS module).
- `node --input-type=module -e "import('./src/content/site.ts').then(({content,langs})=>{const a=content.en,b=content.pt; if(langs.length!==2||a.projects.length!==7||b.projects.length!==7) throw Error('counts'); for(const c of [a,b]){ if(!c.hero.tag||!c.terminal.statusOut||!c.services.items.length||!c.about.paragraphs.length||!c.contact.form.submit) throw Error('empty'); } })"` exits 0 (Node ≥22.23 strips TS types).

---

## Task 2 — Theme shell, global styles, header/footer, routing

**Files**
- `src/styles/global.css` — new: reset, tokens (light `:root` + `:root[data-theme='dark']` from spec), body grid background, typography base, focus styles, skip link, `.container`, header (brand/cursor, nav, tools, language links, theme toggle), footer, button classes, reduced-motion rules; plus dark-mode icon visibility rules.
- `src/layouts/BaseLayout.astro` — new: props `{ lang: Lang; title: string; description: string }`; `<html lang={lang === 'pt' ? 'pt-BR' : 'en'}>`; head meta charset/viewport/title/description, Google Fonts `<link>` (Space Grotesk 400–700, Inter 400–700, JetBrains Mono 400/500/700), favicon links (`/favicon.svg`, `/favicon.ico`), inline `is:inline` pre-paint theme script from spec, global CSS import, `<body id="top">`, skip link, `<Header lang={lang} />`, `<main id="main">` with `<slot />`, `<Footer lang={lang} />`.
- `src/components/Header.astro` — new: props `{ lang: Lang }`; brand `vitor.misumi_` linking `/{lang}/#top`; nav anchors from `content[lang].nav`; EN/PT links (`/en/`, `/pt/`) with `aria-current="page"` on active and `hreflang`; theme toggle button with both inline SVGs and `data-label-to-light`/`data-label-to-dark` from `content[lang].theme`; bundled `<script>` that toggles `data-theme`, persists `localStorage('vm-theme')`, updates `aria-pressed`/`aria-label`.
- `src/components/Footer.astro` — new: props `{ lang: Lang }`; brand, dynamic `© {new Date().getFullYear()} Vitor Misumi`, social links (GitHub, LinkedIn) from `socials`, back-to-top anchor `#top`.
- `src/pages/index.astro` — replace starter with minimal static redirect to `/en/` (meta refresh + canonical + fallback link).
- `src/pages/[lang]/index.astro` — new: `getStaticPaths()` for `en`/`pt`, reads `content[lang]`, renders `BaseLayout` with `<Fragment slot="…">`? (no slot needed; sections imported/rendered inside `BaseLayout` in later tasks — for this task render an empty `<div class="home-sections">` and add imports in Tasks 3–5). Import `../styles/global.css` through BaseLayout only. Validate `lang`.

**Interfaces**
- Consumes: `content`, `langs`, `socials`, `Lang` from `src/content/site.ts`.
- Produces: `BaseLayout.astro` (props `lang`, `title`, `description`; default slot for page content), `Header.astro` (prop `lang`), `Footer.astro` (prop `lang`), CSS classes/tokens for later components, routes `/en/`, `/pt/`, `/`.

**Steps**
1. Write `global.css` foundation and shell styles.
2. Create `BaseLayout.astro`, `Header.astro`, `Footer.astro`.
3. Replace `src/pages/index.astro`; create `src/pages/[lang]/index.astro`.
4. Run `npm run check` and `npm run build`.

**Tests**
- `npm run check` and `npm run build` exit 0.
- Built HTML assertions (`dist/index.html`, `dist/en/index.html`, `dist/pt/index.html`):
  - `index.html` contains `url=/en/`.
  - `en/index.html` contains `lang="en"`, `vitor`, `01_work`, `02_services`, `03_about`, `04_contact`, `href="/pt/"`, `vm-theme`, `Skip to content`, `id="main"`, `id="top"`.
  - `pt/index.html` contains `lang="pt-BR"`, `01_trabalhos`, `03_sobre`, `Pular para o conteúdo`, `href="/en/"`.
- Built CSS contains `#8fc0a9`, `#1f4436`, `[data-theme=dark]` (or `[data-theme="dark"]`).
- Browser check (dev server background `astro dev --background` or preview): light theme matches B4 tokens on fresh load with light system; toggling switches to B2 dark tokens and survives reload (localStorage); no console errors.

---

## Task 3 — Hero, terminal card, and stack ticker

**Files**
- `src/components/Hero.astro` — new: props `{ lang: Lang }`; renders tag, `h1` with `VITOR` / `MISUMI<span class="cursor">_</span>`, lead, primary CTA (`href="#contact"`), secondary CTA (`href="#work"`), and `<slot />` for the terminal card (or imports TerminalCard directly; plan: imports `TerminalCard` and composes it in the hero right column).
- `src/components/TerminalCard.astro` — new: props `{ lang: Lang }`; header dots (aria-hidden) + path; body lines from `content[lang].terminal` with accent `$` prompts, muted outputs, accent `●` on status line.
- `src/components/Ticker.astro` — new: renders `content[lang].ticker` list twice (second copy `aria-hidden="true"`) inside `.ticker-track`.
- `src/styles/global.css` — append hero, terminal card, ticker styles per spec (grid, breakpoints, reduced motion).
- `src/pages/[lang]/index.astro` — render `<Hero>`, `<Ticker>` above the empty sections container.

**Interfaces**
- Consumes: `content[lang].hero`, `content[lang].terminal`, `content[lang].ticker`, `Lang`; `BaseLayout`.
- Produces: `Hero.astro`, `TerminalCard.astro`, `Ticker.astro` (each prop `lang`).

**Steps**
1. Add component styles to `global.css`.
2. Create components and wire into `[lang]/index.astro`.
3. Run `npm run check` and `npm run build`.

**Tests**
- `npm run check`, `npm run build` exit 0.
- `dist/en/index.html` contains `WEB DESIGN &amp; DEVELOPMENT` (or rendered text `WEB DESIGN & DEVELOPMENT`), `VITOR`, `MISUMI`, `Start a project`, `See recent work`, `~/studio`, `whoami`, `services.json`, `available for new projects`, and `ASTRO` / `SVELTE` / `FIGMA` each at least twice (duplicated ticker, second copy `aria-hidden="true"`).
- `dist/pt/index.html` contains `DESIGN E DESENVOLVIMENTO WEB`, `Iniciar um projeto`, `Ver trabalhos recentes`, `disponível para novos projetos`.
- Browser check at 1280px and 390px widths: no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`), hero stacks below 960px, ticker animates and stops under `prefers-reduced-motion: reduce` (emulated via devtools or CSS grep for the media query).

---

## Task 4 — Selected work and services sections

**Files**
- `src/components/Work.astro` — new: props `{ lang: Lang }`; section `id="work"`; label + title + range + intro; rows from `content[lang].projects` (newest first) with index `01…07`, title, description, category, year, arrow; linked projects render `<a href={link} target="_blank" rel="noopener">` with `↗`; unlinked render `<article>` with arrow hidden; first row `featured` class.
- `src/components/Services.astro` — new: props `{ lang: Lang }`; section `id="services"`; label + title + intro; three service cards (`S.01`–`S.03`, title, summary, `+` item list).
- `src/styles/global.css` — append work list + services styles and responsive rules per spec (work grid template, featured/hover/focus states, mobile column hiding; services 3-col → 1-col below 860px).
- `src/pages/[lang]/index.astro` — render `<Work lang={lang} />` and `<Services lang={lang} />` in order after `<Ticker>` (Ticker full-bleed may sit outside container; Work/Services inside `.container` as section blocks; keep semantic sectioning).

**Interfaces**
- Consumes: `content[lang].projects`, `content[lang].work`, `content[lang].services.items`, `Lang`.
- Produces: `Work.astro`, `Services.astro`.

**Steps**
1. Create components and append CSS.
2. Wire into `[lang]/index.astro`.
3. Run `npm run check`, `npm run build`.

**Tests**
- `npm run check`, `npm run build` exit 0.
- `dist/en/index.html` contains `01_work` section heading text `Selected work`, all 7 EN project titles (`ERP Climatizar`, `Planenrac ERP`, `E-Commerce Maria Bonita`, `Alexandre Martins`, `FlowClock`, `Planenrac Website`, `Dashboard`), 3 external links (`https://maria-bonita.it/`, `https://www.planenrac.com.br`, `https://tercofinal.streamlit.app/`) with `target="_blank"` and `rel="noopener"`, and service titles `Websites`, `Web apps`, `Care &amp; evolution`.
- `dist/pt/index.html` contains `Trabalhos selecionados`, `ERP Planenrac`, `Aplicativo web · ERP`, `Manutenção e evolução`.
- Browser check: first work row accent-styled; hovering/focusing a linked row switches to accent bg; keyboard Tab reaches linked rows with visible focus outline; mobile (390px) work list shows no category column and no overflow.

---

## Task 5 — About and contact sections

**Files**
- `src/components/About.astro` — new: props `{ lang: Lang }`; section `id="about"`; label + title; two paragraphs; facts panel (4 rows from `content[lang].about.facts`).
- `src/components/Contact.astro` — new: props `{ lang: Lang }`; section `id="contact"`; label + title + intro; left form (`name`, `email`, `message` with labels/placeholders, hidden `access_key` = `7636656c-4f9f-44f5-b099-851cd26215b4`, `subject` = `New project inquiry — vitormisumi.com`, honeypot `botcheck` hidden + `tabindex="-1"` + `autocomplete="off"`, submit button) and right socials panel (note, GitHub + LinkedIn links from `socials`, `role="status" aria-live="polite"` status element); bundled `<script>` implementing the Web3Forms AJAX flow from the spec (disable button while sending, status text from content, reset on success, error on failure/network error).
- `src/styles/global.css` — append about + contact styles, form field styles, `--error` status color, mobile stacking.
- `src/pages/[lang]/index.astro` — render `<About lang={lang} />` and `<Contact lang={lang} />` after `<Services>`.

**Interfaces**
- Consumes: `content[lang].about`, `content[lang].contact`, `socials`, `Lang`.
- Produces: `About.astro`, `Contact.astro`.

**Steps**
1. Create components and append CSS.
2. Wire into `[lang]/index.astro`.
3. Run `npm run check`, `npm run build`.

**Tests**
- `npm run check`, `npm run build` exit 0.
- `dist/en/index.html` contains `03_about`, `Modern stack, direct communication.`, `Freelance web developer`, `04_contact`, `Let's build something.`, form fields `name="name"`, `name="email"`, `name="message"`, `7636656c-4f9f-44f5-b099-851cd26215b4`, `https://github.com/vitormisumi`, `https://www.linkedin.com/in/vitormisumi`, `Send message`, `Message sent!`; built JS bundle (search `dist/_astro/*.js`) contains `api.web3forms.com/submit`.
- `dist/pt/index.html` contains `03_sobre`, `Tecnologia moderna, comunicação direta.`, `04_contato`, `Vamos construir algo?`, `Enviar mensagem`.
- Browser check: submit empty form blocked by required validation; labels bound to inputs; status region present; no real Web3Forms request sent during checks (or only with a dummy/invalid payload that is not delivered — do not submit real test messages). All section ids `work`, `services`, `about`, `contact` exist and nav anchors resolve.

---

## Task 6 — 404 page and end-to-end integration pass

**Files**
- `src/pages/404.astro` — new: standalone page importing `src/styles/global.css`, same head meta/fonts/theme init script as BaseLayout (or reuse a shared `ThemeHead.astro`? keep simple: minimal `<html lang="en">`, head with fonts + global.css + theme init script), centered panel: `404`, `Page not found` / `Página não encontrada` short text, links to `/en/` and `/pt/`.
- `src/styles/global.css` — append 404 styles; fix any responsive/visual issues found in the end-to-end pass (no structural changes).
- `README.md` — final command/behavior check if needed.

**Interfaces**
- Consumes: `global.css`, theme init snippet.
- Produces: static `dist/404.html`.

**Steps**
1. Create `404.astro` and styles.
2. Run full gates, serve `dist/` with `npm run preview` and do a browser pass on `/en/`, `/pt/`, `/` redirect, `/404.html` at desktop + mobile widths in both themes.

**Tests**
- `npm run check`, `npm run build` exit 0.
- `dist/404.html` exists and contains `404` and `/en/` link.
- All internal links/anchors valid: every `href="#..."` has a matching `id` in the same built page; language links `/en/`, `/pt/` return 200 via preview server; `/` redirects/reaches EN in browser.
- Browser pass confirms: theme toggle + persistence, layout has no horizontal overflow at 390px/768px/1280px, ticker animation respects reduced motion, focus outlines visible, contact form fields usable, both themes render B2/B4 palettes.
- `git status` clean except intentional files; plan deleted after merge per pipeline.
