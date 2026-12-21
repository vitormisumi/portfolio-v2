/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// Deliberately NOT using `defineConfig` from '@storybook-astro/framework/vitest':
// `storybookTest` already applies the framework's Vite config, including the
// Astro plugins. No `setupFiles` either — addon-vitest provides the project
// annotations and browser environment itself.
export default defineConfig({
  plugins: [storybookTest({ configDir: '.storybook' })],
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
