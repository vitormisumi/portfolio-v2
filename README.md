# Vitor Misumi — Portfolio

Portfolio website for Vitor Misumi, a freelance web developer building fast, reliable websites and web apps for small businesses. Built with Astro as a fully static site, bilingual in English and Portuguese, with a light theme (B4 · Bone & Forest) and dark theme (B2 · Graphite & Sage).

## Commands

All commands are run from the project root:

| Command                        | Action                                                      |
| :----------------------------- | :---------------------------------------------------------- |
| `npm install`                  | Install dependencies                                        |
| `npm run dev`                  | Start the local dev server at `localhost:4321`              |
| `npm run build`                | Build the production site to `./dist/`                      |
| `npm run check`                | Run `astro check` (type and template checks)                |
| `npm run preview`              | Preview the production build locally                        |
| `npm run storybook`            | Start the Storybook dev server at `localhost:6006`          |
| `npm run build-storybook`      | Build the static Storybook to `./storybook-static/`         |
| `npm test`                     | Run portable Vitest tests and Storybook browser tests       |
| `npm run test:portable`        | Run the portable-story Vitest tests in `happy-dom`          |
| `npm run test:storybook`       | Run the Storybook Vitest browser tests in headless Chromium |
| `npm run test:watch`           | Run the portable-story Vitest tests in watch mode           |
| `npm run test:storybook:watch` | Run the Storybook Vitest browser tests in watch mode        |
| `npm run fmt`                  | Format the project with oxfmt                               |
| `npm run fmt:check`            | Check formatting with oxfmt                                 |

## Component testing

Stories and portable tests live beside each component under `src/components/` (`*.stories.ts` and `*.test.ts`). `npm run storybook` opens the interactive Storybook with the Docs, Accessibility, and Vitest addons, and `npm run build-storybook` generates the static build in `./storybook-static/` (ignored by git).

Stories cover locale (English and Portuguese), responsive viewports (mobile 320px, tablet 834px, desktop 1280px via Storybook viewport globals), light and dark themes via the Storybook toolbar and globals, and interactive states: the Header theme toggle, Contact form validation, sending, success, and error, and keyboard focus on Contact and Work.

`npm test` runs both test suites. `npm run test:portable` runs the portable-story Vitest tests in `happy-dom`, which remain fast content, markup, and localization checks; they do not execute Astro `<script>` blocks. `npm run test:storybook` runs the Storybook Vitest browser tests in headless Chromium, exercising play-function assertions, layout and theme checks, and Storybook accessibility checks (WCAG A/AA, `a11y.test = 'error'`). `npm run test:watch` and `npm run test:storybook:watch` run the respective suites in watch mode.

Browser tests require one-time Playwright Chromium binaries:

```
npx playwright install chromium
```

CI installs the Chromium binaries with `npx playwright install --with-deps chromium` before running `npm test`.

Note: because the Storybook browser tests use a separate `vitest.storybook.config.ts`, the Storybook UI Test widget (which scans `vitest.config.*` and `vite.config.*`) does not pick up the Storybook browser project. Use `npm run test:storybook` as the test gate; the Storybook Accessibility panel remains available for manual checks.

## Font mockups

`/fonts/` is a comparison chooser page with live specimen cards for four monospace candidates, each linking to a full-site mockup:

- `/fonts/iosevka-charon-mono/`
- `/fonts/oxygen-mono/`
- `/fonts/space-mono/`
- `/fonts/share-tech-mono/`

These routes are comparison previews only; the production site typography and existing pages are unchanged. The font catalog lives in `src/content/fonts.ts`, and mockup-only layout styles live in `src/styles/font-mockups.css`.

## Contact form (Netlify Forms)

The contact form (`contact-en` / `contact-pt`) uses Netlify Forms (`data-netlify="true"`). Netlify detects the static form at deploy time, so **form detection must be enabled in the Netlify UI** for submissions to be captured. Configure submission notifications under **Forms > Submission notifications**. Local development cannot deliver form submissions; verify the form with a live test submission after deploy.
