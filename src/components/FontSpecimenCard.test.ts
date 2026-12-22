import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { fontMockups } from '../content/fonts';
import { content } from '../content/site';
import * as stories from './FontSpecimenCard.stories';

const { IosevkaCharonMono, OxygenMono, SpaceMono, ShareTechMono } = composeStories(stories);

const storyByFont = {
  'iosevka-charon-mono': IosevkaCharonMono,
  'oxygen-mono': OxygenMono,
  'space-mono': SpaceMono,
  'share-tech-mono': ShareTechMono,
} as const;

for (const font of fontMockups) {
  test(`FontSpecimenCard renders ${font.name} specimen content and link`, async () => {
    await renderStory(storyByFont[font.id]);

    const card = screen.getByRole('article', { name: font.name });
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute('data-font-mockup', font.id);

    const heading = within(card).getByRole('heading', { level: 2, name: font.name });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveAttribute('id', `font-card-${font.id}`);

    expect(card).toHaveTextContent(font.name);
    expect(card).toHaveTextContent('Weights');
    expect(card).toHaveTextContent(font.weights);

    expect(card).toHaveTextContent(content.en.hero.tag);
    expect(card).toHaveTextContent(content.en.hero.name);
    expect(card).toHaveTextContent(content.en.hero.lead);
    expect(card).toHaveTextContent(content.en.terminal.whoamiOut);
    expect(card).toHaveTextContent(content.pt.about.title);
    expect(card).toHaveTextContent(content.pt.terminal.statusOut);

    const link = within(card).getByRole('link', {
      name: `Open full mockup of ${font.name}`,
    });
    expect(link).toHaveAttribute('href', `/fonts/${font.id}/`);
    expect(link).toHaveTextContent('Open full mockup');
  });
}
