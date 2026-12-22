import './preview.css';
import type { Preview } from '@storybook-astro/framework';
import { normalizePalette } from '../src/scripts/theme';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'error',
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: 'Color scheme',
      toolbar: {
        title: 'Palette',
        icon: 'paintbrush',
        items: [
          { value: 'bone', title: 'Bone & Forest' },
          { value: 'grey', title: 'Graphite & Silver' },
          { value: 'blueprint', title: 'Blueprint' },
          { value: 'copper', title: 'Ink & Copper' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    palette: 'bone',
    viewport: { value: 'desktop', isRotated: false },
  },
  beforeEach({ globals }) {
    const theme = globals.theme === 'dark' ? 'dark' : 'light';
    const palette = normalizePalette(globals.palette);
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.mode = theme;
    root.dataset.palette = palette;
    try {
      localStorage.removeItem('vm-theme');
      localStorage.removeItem('vm-palette');
    } catch {
      // Storage may be unavailable; theming still applies.
    }
  },
};

export default preview;
