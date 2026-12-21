import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type Lang } from '../content/site';
import * as stories from './Services.stories';

const { English, Portuguese } = composeStories(stories);

function assertServices(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];

  const section = screen.getByRole('region', { name: t.services.title });
  expect(section).toHaveAttribute('id', 'services');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.services.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.services.label)).toBeInTheDocument();
  expect(within(section).getByText(t.services.intro)).toBeInTheDocument();

  const cards = Array.from(section.querySelectorAll('.service-card'));
  expect(cards).toHaveLength(t.services.items.length);

  t.services.items.forEach((service, i) => {
    const card = cards[i]!;
    expect(card.tagName).toBe('ARTICLE');
    expect(within(card as HTMLElement).getByText(service.id)).toBeInTheDocument();
    expect(
      within(card as HTMLElement).getByRole('heading', { level: 3, name: service.title }),
    ).toBeInTheDocument();
    expect(within(card as HTMLElement).getByText(service.summary)).toBeInTheDocument();

    const listItems = within(card as HTMLElement).getAllByRole('listitem');
    expect(listItems.map((item) => item.textContent)).toEqual(service.items);
  });

  expect(screen.queryByRole('region', { name: other.services.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.intro)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.label)).not.toBeInTheDocument();
}

test('Services English renders heading, metadata and service cards', async () => {
  await renderStory(English);
  assertServices('en', 'pt');
});

test('Services Portuguese renders localized heading, metadata and service cards', async () => {
  await renderStory(Portuguese);
  assertServices('pt', 'en');
});
