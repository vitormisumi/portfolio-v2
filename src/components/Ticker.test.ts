import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content } from '../content/site';
import * as stories from './Ticker.stories';

const { English, Portuguese } = composeStories(stories);

test('Ticker English renders four copies with decorative copies hidden', async () => {
  await renderStory(English);
  const t = content.en;

  expect(screen.getAllByRole('list')).toHaveLength(1);

  const lists = screen.getAllByRole('list', { hidden: true });
  expect(lists).toHaveLength(4);
  expect(lists[0]).not.toHaveAttribute('aria-hidden');
  for (const list of lists.slice(1)) {
    expect(list).toHaveAttribute('aria-hidden', 'true');
  }

  for (const list of lists) {
    const items = within(list).getAllByRole('listitem', { hidden: true });
    expect(items.map((item) => item.textContent)).toEqual(t.ticker);
  }
});

test('Ticker Portuguese renders four copies with localized items', async () => {
  await renderStory(Portuguese);
  const t = content.pt;

  expect(screen.getAllByRole('list')).toHaveLength(1);

  const lists = screen.getAllByRole('list', { hidden: true });
  expect(lists).toHaveLength(4);
  expect(lists[0]).not.toHaveAttribute('aria-hidden');
  for (const list of lists.slice(1)) {
    expect(list).toHaveAttribute('aria-hidden', 'true');
  }

  for (const list of lists) {
    const items = within(list).getAllByRole('listitem', { hidden: true });
    expect(items.map((item) => item.textContent)).toEqual(t.ticker);
  }
});
