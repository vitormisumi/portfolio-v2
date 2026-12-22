## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

For any task that changes how the UI looks (component, story, style, theme, or design token), start both servers before editing so the user can visually inspect the changes:

- Dev server: `astro dev --background`
- Storybook: `npm run storybook` (background, port 6006)

Before editing, confirm both servers respond HTTP 200 from the current worktree. If port 6006 is held by another process, stop only a stale Storybook process from another worktree; otherwise choose and report an alternate port, and never accept an unrelated process's 200 as this worktree's Storybook.

Both servers must stay running through the completion report and must not be stopped during verification or before the user answers the cleanup ask; approved worktree removal stops them. Report their URLs.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First start the Storybook server and invoke the Storybook skills of steps 2 and 3, before you edit any file. Then follow each skill at its step.

1. Start the Storybook dev server in the background (`npm run storybook`, port 6006) and confirm the responding server is this worktree's before editing, so the user can visually inspect changes.
2. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
3. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
