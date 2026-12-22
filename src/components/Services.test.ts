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

  const firstService = t.services.items[0]!;
  const lastService = t.services.items[t.services.items.length - 1]!;
  const range = `${firstService.id} — ${lastService.id}`;
  const headRow = section.querySelector('.section-head-row');
  expect(headRow, 'services label and range share the section head row').not.toBeNull();
  expect(within(headRow as HTMLElement).getByText(t.services.label)).toBeInTheDocument();
  expect(within(headRow as HTMLElement).getByText(range)).toBeInTheDocument();

  const cards = Array.from(section.querySelectorAll('.service-card'));
  expect(cards).toHaveLength(t.services.items.length);

  t.services.items.forEach((service, i) => {
    const card = cards[i]!;
    const cardQueries = within(card as HTMLElement);
    expect(card.tagName).toBe('ARTICLE');
    expect(cardQueries.getByText(service.id)).toBeInTheDocument();
    expect(cardQueries.getByRole('heading', { level: 3, name: service.title })).toBeInTheDocument();
    expect(cardQueries.getByText(service.summary)).toBeInTheDocument();

    const icons = card.querySelectorAll('.service-icon');
    expect(icons, `${service.id} has one icon tile`).toHaveLength(1);
    const icon = icons[0]!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.querySelectorAll('svg'), `${service.id} icon has inline svg`).toHaveLength(1);

    const listItems = cardQueries.getAllByRole('listitem');
    expect(listItems.map((item) => item.textContent)).toEqual(service.items);

    const link = cardQueries.getByRole('link', {
      name: `${t.services.cta} — ${service.title}`,
    });
    expect(link).toHaveAttribute('href', '#contact');
    const arrow = link.querySelector('.service-link-arrow');
    expect(arrow, `${service.id} link has an arrow`).not.toBeNull();
    expect(arrow).toHaveAttribute('aria-hidden', 'true');
  });

  expect(screen.queryByRole('region', { name: other.services.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.intro)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.label)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.services.cta)).not.toBeInTheDocument();
}

test('Services English renders heading, metadata and service cards', async () => {
  await renderStory(English);
  assertServices('en', 'pt');
});

test('Services Portuguese renders localized heading, metadata and service cards', async () => {
  await renderStory(Portuguese);
  assertServices('pt', 'en');
});
