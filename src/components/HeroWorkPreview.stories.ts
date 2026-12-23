import type { WorkProject } from '../content/directus';
import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import HeroWorkPreview from './HeroWorkPreview.astro';
import {
  heroEmptyCategoryProjects,
  heroMobileMainProjects,
  heroNoImageProjects,
  heroPtProjects,
  heroSingleImageProjects,
  heroTwoImageProjects,
  heroWorkProjects,
} from './hero-fixtures';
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
  title: 'Components/HeroWorkPreview',
  component: HeroWorkPreview,
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
};

export default meta;

const MAIN_SIZES = {
  desktop: '(min-width: 960px) 520px, 100vw',
  mobile: '(min-width: 960px) 300px, min(60vw, 300px)',
};
const THUMB_SIZES = '(min-width: 960px) 240px, (min-width: 600px) 340px, 46vw';

const heroColumnDecorator = (Story: () => string) =>
  `<div style="width: min(100%, 520px); margin-inline: auto;">${Story()}</div>`;

function imageProjects(projects: WorkProject[]): WorkProject[] {
  return projects.filter((project) => project.images.length > 0).slice(0, 3);
}

function previewParts(lang: Lang = 'en') {
  const t = content[lang];
  const aside = screen.getByRole('complementary', { name: t.hero.workPreview.label });
  const label = aside.querySelector<HTMLElement>('.hero-work-label');
  const main = aside.querySelector<HTMLElement>('.hero-work-main');
  const mainImage = main?.querySelector<HTMLImageElement>('img');
  const mainTitle = main?.querySelector<HTMLElement>('.hero-work-main-title');
  const mainMeta = main?.querySelector<HTMLElement>('.hero-work-main-meta');
  const thumbsGrid = aside.querySelector<HTMLElement>('.hero-work-thumbs');
  const thumbs = Array.from(aside.querySelectorAll<HTMLElement>('.hero-work-thumb'));
  if (!label || !main || !mainImage || !mainTitle || !mainMeta || !thumbsGrid) {
    throw new Error('Hero work preview is missing its main figure or labels');
  }
  return { t, aside, label, main, mainImage, mainTitle, mainMeta, thumbsGrid, thumbs };
}

function expectPreview(
  lang: Lang,
  projects: WorkProject[],
  viewport: 'mobile' | 'tablet' | 'desktop',
) {
  const other = content[lang === 'en' ? 'pt' : 'en'];
  const { t, aside, label, main, mainImage, mainTitle, mainMeta, thumbsGrid, thumbs } =
    previewParts(lang);
  expectViewport(viewport);
  expectVisibleInViewport(aside);
  expectVisibleInViewport(label);
  expect(label).toHaveTextContent(t.hero.workPreview.label);
  expect(within(aside).queryByText(other.hero.workPreview.label)).not.toBeInTheDocument();
  expect(aside).not.toHaveAttribute('aria-label', other.hero.workPreview.label);
  expect(within(aside).queryByRole('link')).toBeNull();
  expect(within(aside).queryByRole('button')).toBeNull();
  expect(aside.querySelectorAll('script, dialog')).toHaveLength(0);

  const selected = imageProjects(projects);
  expect(selected).toHaveLength(3);
  const mainProject = selected[0]!;
  expectVisibleInViewport(main);
  expectVisibleInViewport(mainImage);
  expect(mainImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${mainProject.title}`);
  expect(mainImage).toHaveAttribute('sizes', MAIN_SIZES.desktop);
  expect(mainImage).not.toHaveClass('hero-work-main-image--mobile');
  expect(mainTitle).toHaveTextContent(mainProject.title);
  expect(mainMeta).toHaveTextContent(
    [mainProject.category, mainProject.year].filter(Boolean).join(' · '),
  );

  expect(thumbs).toHaveLength(2);
  expectGridColumns(thumbsGrid, 2);
  thumbs.forEach((thumb, index) => {
    const project = selected[index + 1]!;
    const image = thumb.querySelector<HTMLImageElement>('img');
    const caption = thumb.querySelector<HTMLElement>('.hero-work-thumb-caption');
    if (!image || !caption) {
      throw new Error(`Hero work preview thumbnail ${index + 1} is incomplete`);
    }
    expectVisibleInViewport(image);
    expect(image).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${project.title}`);
    expect(image).toHaveAttribute('sizes', THUMB_SIZES);
    expect(image).toHaveAttribute('width', '720');
    expect(caption).toHaveTextContent(project.title);
  });

  for (const image of Array.from(aside.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }

  expectNoHorizontalOverflow();
}

export const English = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectPreview('en', heroWorkProjects, 'desktop');
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectPreview('pt', heroPtProjects, 'desktop');
  },
};

export const Mobile = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectPreview('en', heroWorkProjects, 'mobile');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectPreview('en', heroWorkProjects, 'tablet');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: darkGlobals,
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectDarkTheme();
    expectPreview('en', heroWorkProjects, 'desktop');
    const { aside } = previewParts('en');
    expect(getComputedStyle(aside).backgroundColor, 'preview uses the dark panel token').toBe(
      'rgb(35, 31, 27)',
    );
    expect(getComputedStyle(aside).color, 'preview uses the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
  },
};

export const NoImages = {
  args: { lang: 'en' as Lang, projects: heroNoImageProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
    expect(
      screen.queryByRole('complementary', { name: content.en.hero.workPreview.label }),
    ).toBeNull();
    expect(document.querySelector('.hero-work-preview')).toBeNull();
    expect(document.querySelectorAll('img')).toHaveLength(0);
    expectNoHorizontalOverflow();
  },
};

export const EmptyCategory = {
  args: { lang: 'en' as Lang, projects: heroEmptyCategoryProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const aside = screen.getByRole('complementary', {
      name: content.en.hero.workPreview.label,
    });
    const mainProject = imageProjects(heroEmptyCategoryProjects)[0]!;
    expect(mainProject.category).toBe('');
    const meta = aside.querySelector<HTMLElement>('.hero-work-main-meta');
    expect(meta).not.toBeNull();
    expect(meta).toHaveTextContent('2023');
    expect(meta!.textContent?.trim()).toBe('2023');
    expect(aside.querySelector('.hero-work-main-title')).toHaveTextContent(mainProject.title);
    expectVisibleInViewport(aside);
    expectNoHorizontalOverflow();
  },
};

export const MobileMain = {
  args: { lang: 'en' as Lang, projects: heroMobileMainProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const t = content.en;
    const mainProject = imageProjects(heroMobileMainProjects)[0]!;
    expect(mainProject.imagesFrame).toBe('mobile');
    const { aside, main, mainImage } = previewParts('en');

    expect(mainImage).toHaveClass('hero-work-main-image--mobile');
    expect(mainImage).toHaveAttribute('sizes', MAIN_SIZES.mobile);
    expect(mainImage).toHaveAttribute('width', '720');
    expect(mainImage).toHaveAttribute(
      'height',
      String(Math.round((720 * mainProject.images[0]!.height) / mainProject.images[0]!.width)),
    );
    expect(mainImage).toHaveAttribute(
      'alt',
      `${t.work.gallery.screenshotAlt} ${mainProject.title}`,
    );
    expect(
      getComputedStyle(mainImage).maxWidth,
      'mobile main image is capped to a 300px column',
    ).toBe('300px');
    const rect = mainImage.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(0);
    expect(rect.width, 'mobile main image stays within 300px at desktop').toBeLessThanOrEqual(
      300.5,
    );
    expectVisibleInViewport(main);
    expectVisibleInViewport(mainImage);
    expectVisibleInViewport(aside);
    expectNoHorizontalOverflow();
  },
};

export const SingleImage = {
  args: { lang: 'en' as Lang, projects: heroSingleImageProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const aside = screen.getByRole('complementary', {
      name: content.en.hero.workPreview.label,
    });
    expect(aside.querySelector('.hero-work-thumbs')).toBeNull();
    expect(aside.querySelectorAll('.hero-work-thumb')).toHaveLength(0);
    expect(aside.querySelectorAll('.hero-work-main')).toHaveLength(1);
    expect(aside.querySelectorAll('img')).toHaveLength(1);
    const mainImage = aside.querySelector<HTMLImageElement>('.hero-work-main-image');
    expect(mainImage).not.toBeNull();
    expect(mainImage).not.toHaveClass('hero-work-main-image--mobile');
    expect(mainImage).toHaveAttribute('sizes', MAIN_SIZES.desktop);
    expectVisibleInViewport(aside);
    expectVisibleInViewport(mainImage!);
    expectNoHorizontalOverflow();
  },
};

export const TwoImages = {
  args: { lang: 'en' as Lang, projects: heroTwoImageProjects },
  decorators: [heroColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const aside = screen.getByRole('complementary', {
      name: content.en.hero.workPreview.label,
    });
    const thumbsGrid = aside.querySelector<HTMLElement>('.hero-work-thumbs');
    expect(thumbsGrid).not.toBeNull();
    expectGridColumns(thumbsGrid!, 2);
    const thumbs = Array.from(aside.querySelectorAll<HTMLElement>('.hero-work-thumb'));
    expect(thumbs).toHaveLength(1);
    const thumbProject = imageProjects(heroTwoImageProjects)[1]!;
    const caption = thumbs[0]!.querySelector<HTMLElement>('.hero-work-thumb-caption');
    expect(caption).toHaveTextContent(thumbProject.title);
    const image = thumbs[0]!.querySelector<HTMLImageElement>('img');
    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('sizes', THUMB_SIZES);
    expect(image).toHaveAttribute('width', '720');
    expectVisibleInViewport(aside);
    expectVisibleInViewport(thumbs[0]!);
    expectVisibleInViewport(image!);
    expectNoHorizontalOverflow();
  },
};
