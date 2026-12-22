import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { fontMockups } from '../content/fonts';
import * as stories from './FontMockupBar.stories';

const { IosevkaCharonMono, OxygenMono, SpaceMono, ShareTechMono } = composeStories(stories);

const storyByFont = {
  'iosevka-charon-mono': IosevkaCharonMono,
  'oxygen-mono': OxygenMono,
  'space-mono': SpaceMono,
  'share-tech-mono': ShareTechMono,
} as const;

for (const font of fontMockups) {
  test(`FontMockupBar marks ${font.name} as current and links every mockup`, async () => {
    await renderStory(storyByFont[font.id]);

    const nav = screen.getByRole('navigation', { name: 'Font mockup switcher' });
    expect(nav).toBeInTheDocument();

    const current = nav.querySelector('.font-mockup-current');
    expect(current).toHaveTextContent(font.name);

    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(fontMockups.length + 1);

    for (const candidate of fontMockups) {
      const link = within(nav).getByRole('link', { name: candidate.name });
      expect(link).toHaveAttribute('href', `/fonts/${candidate.id}/`);
      if (candidate.id === font.id) {
        expect(link).toHaveAttribute('aria-current', 'page');
      } else {
        expect(link).not.toHaveAttribute('aria-current');
      }
    }

    expect(
      within(nav)
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'page'),
    ).toHaveLength(1);

    const allLink = within(nav).getByRole('link', { name: 'All mockups' });
    expect(allLink).toHaveAttribute('href', '/fonts/');
  });
}
