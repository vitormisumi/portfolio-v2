import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import Ticker from './Ticker.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisible,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const meta = {
  title: 'Components/Ticker',
  component: Ticker,
  args: { lang: 'en' as Lang },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
};

export default meta;

export const English = {
  args: { lang: 'en' as Lang },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang },
};

function expectTickerLayout() {
  expectNoHorizontalOverflow();
  const t = content.en;
  const ticker = document.querySelector<HTMLElement>('.ticker');
  const track = ticker?.querySelector<HTMLElement>('.ticker-track');
  if (!ticker || !track) {
    throw new Error('Ticker is missing its shell or track');
  }

  expectVisibleInViewport(ticker);
  expect(['hidden', 'clip'], 'ticker clips its moving track').toContain(
    getComputedStyle(ticker).overflowX,
  );

  const tickerRect = ticker.getBoundingClientRect();
  const trackRect = track.getBoundingClientRect();
  expect(trackRect.width, 'ticker track is wider than its clipped viewport').toBeGreaterThan(
    tickerRect.width,
  );
  expect(tickerRect.left, 'ticker starts inside the viewport').toBeGreaterThanOrEqual(-1);
  expect(tickerRect.right, 'ticker ends inside the viewport').toBeLessThanOrEqual(
    window.innerWidth + 1,
  );

  const allLists = within(ticker).getAllByRole('list', { hidden: true });
  expect(allLists, 'ticker renders four track copies').toHaveLength(4);
  for (const list of allLists) {
    expectVisible(list);
  }

  const accessibleList = screen.getByRole('list');
  expect(accessibleList, 'first ticker copy is the accessible list').toBe(allLists[0]);
  expectVisible(accessibleList);
  const items = within(accessibleList).getAllByRole('listitem');
  expect(items.map((item) => item.textContent), 'accessible ticker items are intact').toEqual(
    t.ticker,
  );
  for (const item of items) {
    expectVisible(item);
  }

  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectTickerLayout();
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectTickerLayout();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectTickerLayout();

    const firstItem = screen.getByRole('list').querySelector('li');
    if (!firstItem) {
      throw new Error('Accessible ticker list has no items');
    }
    expect(
      getComputedStyle(firstItem).color,
      'ticker items use the dark accent token',
    ).toBe('rgb(143, 192, 169)');
  },
};
