import { defineConfig } from '@storybook-astro/framework/vitest';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
  },
});
