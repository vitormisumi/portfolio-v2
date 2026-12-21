import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, userEvent } from 'storybook/test';
import Work from './Work.astro';
import {
  darkGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const meta = {
  title: 'Components/Work',
  component: Work,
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

function workParts() {
  const data = content.en;
  const section = screen.getByRole('region', { name: data.work.title });
  const heading = screen.getByRole('heading', { level: 2, name: data.work.title });
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.work-row'));
  const categories = Array.from(section.querySelectorAll<HTMLElement>('.work-category'));
  if (rows.length !== data.projects.length || categories.length !== rows.length) {
    throw new Error('Work is missing its project rows or categories');
  }
  return { data, section, heading, rows, categories };
}

function expectWorkRows(viewport: 'mobile' | 'tablet' | 'desktop') {
  expectNoHorizontalOverflow();
  const { data, section, heading, rows, categories } = workParts();
  const columnCount = viewport === 'mobile' ? 4 : 5;

  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expect(categories.map((category) => category.textContent)).toEqual(
    data.projects.map((project) => project.category),
  );

  rows.forEach((row, i) => {
    expectVisibleInViewport(row);
    expectGridColumns(row, columnCount);
    if (i > 0) {
      expect(
        row.getBoundingClientRect().top,
        `${viewport} work row ${i + 1} stacks below row ${i}`,
      ).toBeGreaterThanOrEqual(rows[i - 1]!.getBoundingClientRect().bottom - 1);
    }
  });

  return { data, section, heading, rows, categories };
}

export const LinkFocus = {
  args: { lang: 'en' as Lang },
  play: async () => {
    const { rows } = workParts();
    const linkedRows = rows.filter((row) => row.matches('a.work-row--link'));
    const firstLink = linkedRows[0];
    if (!firstLink) {
      throw new Error('Work is missing its linked project rows');
    }
    const data = content.en;
    const firstLinkedProject = data.projects.find((project) => project.link);
    expect(firstLink.textContent, 'first linked row is the Maria Bonita project').toContain(
      firstLinkedProject!.title,
    );
    expect(firstLink).toHaveAttribute('href', firstLinkedProject!.link!);
    expect(linkedRows, 'all linked rows are anchors').toHaveLength(
      data.projects.filter((project) => project.link).length,
    );

    await userEvent.tab();

    expect(document.activeElement, 'first tab focuses the first linked work row').toBe(firstLink);
    expect(firstLink.matches(':focus-visible'), 'focused work link matches :focus-visible').toBe(
      true,
    );
    const style = getComputedStyle(firstLink);
    expect(style.outlineStyle, 'focused work link outline style').not.toBe('none');
    expect(parseFloat(style.outlineWidth), 'focused work link outline width').toBeGreaterThan(0);
    expect(style.backgroundColor, 'focused work link accent background').toBe('rgb(31, 68, 54)');
    expect(style.color, 'focused work link accent ink').toBe('rgb(247, 245, 238)');

    await userEvent.tab();
    expect(document.activeElement, 'second tab moves to the next linked work row').toBe(
      linkedRows[1],
    );

    expectNoHorizontalOverflow();
  },
};

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { categories } = expectWorkRows('mobile');

    for (const category of categories) {
      expect(getComputedStyle(category).display, 'work category hidden below 760px').toBe('none');
      expect(category.getClientRects().length, 'hidden work category has no layout boxes').toBe(0);
    }

    expectNoHorizontalOverflow();
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    const { categories } = expectWorkRows('tablet');

    for (const category of categories) {
      expect(getComputedStyle(category).display, 'work category shown at tablet width').not.toBe(
        'none',
      );
      expectVisibleInViewport(category);
    }

    expectNoHorizontalOverflow();
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { rows, categories } = expectWorkRows('desktop');

    for (const category of categories) {
      expectVisibleInViewport(category);
    }

    const featured = rows[0]!;
    expect(featured.classList.contains('featured'), 'first work row is featured').toBe(true);
    expect(
      getComputedStyle(featured).backgroundColor,
      'featured work row uses the dark accent token',
    ).toBe('rgb(143, 192, 169)');
    expect(getComputedStyle(featured).color, 'featured work row uses the dark accent ink token').toBe(
      'rgb(18, 32, 27)',
    );
    expect(
      getComputedStyle(categories[1]!).color,
      'work categories use the dark muted token',
    ).toBe('rgb(147, 160, 155)');

    expectNoHorizontalOverflow();
  },
};
