# Vitor Misumi — Portfolio

Portfolio website for Vitor Misumi, a freelance web developer building fast, reliable websites and web apps for small businesses. Built with Astro as a fully static site, bilingual in English and Portuguese, with a light theme (B4 · Bone & Forest) and dark theme (B2 · Graphite & Sage).

## Commands

All commands are run from the project root:

| Command                     | Action                                                    |
| :-------------------------- | :-------------------------------------------------------- |
| `npm install`               | Install dependencies                                      |
| `npm run dev`               | Start the local dev server at `localhost:4321`            |
| `npm run build`             | Build the production site to `./dist/`                    |
| `npm run check`             | Run `astro check` (type and template checks)              |
| `npm run preview`           | Preview the production build locally                      |
| `npm run storybook`         | Start the Storybook dev server at `localhost:6006`        |
| `npm run build-storybook`   | Build the static Storybook to `./storybook-static/`       |
| `npm test`                  | Run the portable-story Vitest tests                       |
| `npm run test:watch`        | Run the portable-story Vitest tests in watch mode         |
| `npm run fmt`               | Format the project with oxfmt                             |
| `npm run fmt:check`         | Check formatting with oxfmt                               |

## Component testing

Stories and portable tests live beside each component under `src/components/` (`*.stories.ts` and `*.test.ts`). `npm run storybook` opens the interactive Storybook with the Docs and Accessibility addons, and `npm run build-storybook` generates the static build in `./storybook-static/` (ignored by git).

`npm test` runs the portable-story Vitest tests in `happy-dom` and asserts the server-rendered markup and content. Portable tests do not execute Astro `<script>` blocks, so browser interactions such as theme toggling and contact-form submission are checked manually in Storybook. Add a browser test addon if automated interaction testing is needed.
