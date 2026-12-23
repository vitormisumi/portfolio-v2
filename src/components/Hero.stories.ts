import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, within } from 'storybook/test';
import Hero from './Hero.astro';
import { heroNoImageProjects, heroPtProjects, heroWorkProjects } from './hero-fixtures';
import type { WorkProject } from '../content/directus';
import {
  darkGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectNoOverlaps,
  expectViewport,
  expectVisible,
  expectVisibleInViewport,
  expectWithinHorizontally,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const edgeDesktopViewport = {
  name: 'Desktop edge (960px)',
  styles: { width: '960px', height: '1024px' },
  type: 'desktop',
};

const edgeDesktopGlobals = {
  viewport: { value: 'edgeDesktop', isRotated: false },
};

const meta = {
  title: 'Components/Hero',
  component: Hero,
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
};

export default meta;

const TOLERANCE = 1;

function projectsFor(lang: Lang): WorkProject[] {
  return lang === 'pt' ? heroPtProjects : heroWorkProjects;
}

function selectedProjects(projects: WorkProject[]) {
  return {
    desktop: projects.find(
      (project) => project.imagesFrame === 'desktop' && project.images.length > 0,
    ),
    phone: projects.find(
      (project) => project.imagesFrame === 'mobile' && project.images.length > 0,
    ),
  };
}

export const English = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDesktopHero('en');
    expectLeadSentencesOnSeparateLines('en');
    expectLeadSentencesOnSingleLine('en');
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDesktopHero('pt');
    expectLeadSentencesOnSeparateLines('pt');
    expectLeadSentencesOnSingleLine('pt');
  },
};

export const EdgeDesktop = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: edgeDesktopGlobals,
  parameters: {
    viewport: {
      options: { edgeDesktop: edgeDesktopViewport },
    },
  },
  play: async () => {
    await settleLayout();
    expect(window.innerWidth, 'edge desktop viewport width').toBe(960);
    expectDesktopHero('en');
    expectLeadSentencesOnSeparateLines('en');
    expectLeadSentencesOnSingleLine('en');
  },
};

function heroParts(lang: Lang = 'en') {
  const t = content[lang];
  const hero = screen.getByRole('region', { name: t.hero.headline });
  const copy = hero.querySelector<HTMLElement>('.hero-copy');
  if (!copy) {
    throw new Error('Hero is missing its copy column');
  }
  const heading = within(hero).getByRole('heading', { level: 1 });
  const subheading = within(hero).getByRole('heading', { level: 2 });
  const preview = within(hero).getByRole('complementary', { name: t.hero.workPreview.label });
  const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
  const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
  return { t, hero, copy, heading, subheading, preview, ctaPrimary, ctaSecondary };
}

function duoParts(lang: Lang = 'en') {
  const { t, preview } = heroParts(lang);
  const status = preview.querySelector<HTMLElement>('.hero-device-status');
  const caption = preview.querySelector<HTMLElement>('.hero-device-caption');
  const desktopFigure = preview.querySelector<HTMLElement>('.hero-device-desktop');
  const phoneFigure = preview.querySelector<HTMLElement>('.hero-device-phone');
  const desktopImage = preview.querySelector<HTMLImageElement>('.hero-device-desktop-image');
  const phoneImage = preview.querySelector<HTMLImageElement>('.hero-device-phone-image');
  if (!status || !caption || !desktopFigure || !phoneFigure || !desktopImage || !phoneImage) {
    throw new Error('Hero device duo is missing its status, caption, frames or images');
  }
  return { t, preview, status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage };
}

function expectHeroHeadings(lang: Lang = 'en') {
  const { t, heading, subheading } = heroParts(lang);
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);
}

function sentenceRects(lead: HTMLElement, sentence: string): DOMRect[] {
  const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const index = text.data.indexOf(sentence);
    if (index === -1) continue;
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + sentence.length);
    const rects = Array.from(range.getClientRects()).filter(
      (rect) => rect.width > 0 && rect.height > 0,
    );
    if (rects.length > 0) return rects;
  }
  throw new Error(`Hero lead sentence not found: ${sentence}`);
}

function expectLeadSentencesOnSeparateLines(lang: Lang = 'en') {
  const { t, hero } = heroParts(lang);
  const lead = hero.querySelector<HTMLElement>('.hero-lead');
  if (!lead) {
    throw new Error('Hero is missing its lead paragraph');
  }

  const normalizedText = (lead.textContent ?? '').replace(/\s+/g, ' ').trim();
  expect(normalizedText, 'hero lead text keeps both sentences and their separating space').toBe(
    t.hero.lead,
  );

  const sentences = t.hero.lead.split(/(?<=\.)\s+/);
  expect(sentences, 'hero lead has two sentences').toHaveLength(2);

  const firstRects = sentenceRects(lead, sentences[0]!);
  const secondRects = sentenceRects(lead, sentences[1]!);
  const firstBottom = Math.max(...firstRects.map((rect) => rect.bottom));
  const secondTop = Math.min(...secondRects.map((rect) => rect.top));
  expect(
    secondTop,
    'second lead sentence starts on a new line below the first sentence',
  ).toBeGreaterThanOrEqual(firstBottom - 1);
}

function expectLeadSentencesOnSingleLine(lang: Lang = 'en') {
  const { t, hero } = heroParts(lang);
  const lead = hero.querySelector<HTMLElement>('.hero-lead');
  if (!lead) {
    throw new Error('Hero is missing its lead paragraph');
  }

  const sentences = t.hero.lead.split(/(?<=\.)\s+/);
  expect(sentences, 'hero lead has two sentences').toHaveLength(2);

  sentences.forEach((sentence, index) => {
    const tops = new Set(sentenceRects(lead, sentence).map((rect) => Math.round(rect.top)));
    expect(tops.size, `desktop lead sentence ${index + 1} stays on a single line`).toBe(1);
  });
}

function expectEqualCtaWidths(lang: Lang = 'en') {
  const t = content[lang];
  const hero = screen.getByRole('region', { name: t.hero.headline });
  const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
  const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
  const actions = Array.from(hero.querySelectorAll<HTMLElement>('.hero-actions .btn'));
  expect(actions, 'hero actions contain both CTA buttons').toHaveLength(2);
  expect(actions[0], 'primary CTA is a hero action button').toBe(ctaPrimary);
  expect(actions[1], 'secondary CTA is a hero action button').toBe(ctaSecondary);

  const primaryWidth = ctaPrimary.getBoundingClientRect().width;
  const secondaryWidth = ctaSecondary.getBoundingClientRect().width;
  expect(primaryWidth, 'primary CTA has a rendered width').toBeGreaterThan(0);
  expect(secondaryWidth, 'secondary CTA has a rendered width').toBeGreaterThan(0);
  expect(
    Math.abs(primaryWidth - secondaryWidth),
    'hero CTA buttons have equal rendered width',
  ).toBeLessThanOrEqual(1);
}

function expectDuoWiderThanCopy(lang: Lang = 'en') {
  const { hero, copy, preview } = heroParts(lang);
  expectGridColumns(hero, 2);
  const copyWidth = copy.getBoundingClientRect().width;
  const previewWidth = preview.getBoundingClientRect().width;
  expect(copyWidth, 'hero copy column has a rendered width').toBeGreaterThan(0);
  expect(
    previewWidth,
    'desktop device duo column is wider than the hero copy column',
  ).toBeGreaterThan(copyWidth);
}

function expectAlignedRow(left: Element, right: Element, label: string) {
  const leftRect = left.getBoundingClientRect();
  const rightRect = right.getBoundingClientRect();
  expect(rightRect.left, `${label} sit beside each other`).toBeGreaterThanOrEqual(
    leftRect.right - 1,
  );
  const leftCenter = leftRect.top + leftRect.height / 2;
  const rightCenter = rightRect.top + rightRect.height / 2;
  expect(
    Math.abs(leftCenter - rightCenter),
    `${label} align in the two-column row`,
  ).toBeLessThanOrEqual(2);
}

function expectContained(
  element: Element,
  container: Element,
  label: string,
  tolerance = TOLERANCE,
): void {
  const rect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  expect(rect.width, `${label} width`).toBeGreaterThan(0);
  expect(rect.height, `${label} height`).toBeGreaterThan(0);
  expect(rect.left, `${label} left fits its preview column`).toBeGreaterThanOrEqual(
    containerRect.left - tolerance,
  );
  expect(rect.right, `${label} right fits its preview column`).toBeLessThanOrEqual(
    containerRect.right + tolerance,
  );
  expect(rect.top, `${label} top fits its preview column`).toBeGreaterThanOrEqual(
    containerRect.top - tolerance,
  );
  expect(rect.bottom, `${label} bottom fits its preview column`).toBeLessThanOrEqual(
    containerRect.bottom + tolerance,
  );
}

function expectOverlap(a: Element, b: Element, label: string): void {
  const aRect = a.getBoundingClientRect();
  const bRect = b.getBoundingClientRect();
  const overlaps =
    aRect.left < bRect.right - TOLERANCE &&
    bRect.left < aRect.right - TOLERANCE &&
    aRect.top < bRect.bottom - TOLERANCE &&
    bRect.top < aRect.bottom - TOLERANCE;
  expect(overlaps, label).toBe(true);
}

function expectDuoContent(lang: Lang = 'en') {
  const { t, hero, preview } = heroParts(lang);
  const other = content[lang === 'en' ? 'pt' : 'en'];
  const { status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage } = duoParts(lang);
  const { desktop, phone } = selectedProjects(projectsFor(lang));
  if (!desktop || !phone) {
    throw new Error('Fixture must provide desktop and mobile image projects');
  }

  expect(preview).toHaveClass('hero-device-duo');
  expect(preview).toHaveAttribute('aria-label', t.hero.workPreview.label);
  expect(preview).not.toHaveAttribute('aria-label', other.hero.workPreview.label);
  expect(preview.querySelectorAll('figure')).toHaveLength(2);
  expect(preview.querySelectorAll('figcaption')).toHaveLength(0);
  expect(Array.from(preview.children).map((element) => element.className)).toEqual([
    'hero-device-status',
    'hero-device-stage',
    'hero-device-caption',
  ]);
  expect(preview.querySelectorAll('a, [href], button, script, dialog')).toHaveLength(0);

  expectVisible(status);
  expect(status).toHaveTextContent(t.hero.workPreview.status);
  expect(status).not.toHaveTextContent(other.hero.workPreview.status);
  const dot = status.querySelector<HTMLElement>('.hero-device-status-dot');
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute('aria-hidden', 'true');

  expectVisible(desktopFigure);
  expectVisible(desktopImage);
  expect(desktopImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${desktop.title}`);
  expect(desktopImage).toHaveAttribute('loading', 'eager');
  expect(desktopImage).toHaveAttribute('fetchpriority', 'high');

  expectVisible(phoneFigure);
  expectVisible(phoneImage);
  expect(phoneImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${phone.title}`);
  expect(phoneImage).toHaveAttribute('loading', 'lazy');

  expect(preview.querySelectorAll('img')).toHaveLength(2);
  expectVisible(caption);
  expect(caption.textContent?.trim()).toBe(`${desktop.title} + ${phone.title}`);

  for (const image of Array.from(preview.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }

  expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).toBeNull();
  expect(hero.querySelector('.terminal-card')).toBeNull();
  expect(preview).not.toHaveTextContent(other.hero.workPreview.status);
}

function expectDuoGeometry(lang: Lang = 'en') {
  const { preview, status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage } =
    duoParts(lang);
  expectContained(status, preview, 'status pill');
  expectContained(desktopFigure, preview, 'desktop frame');
  expectContained(phoneFigure, preview, 'phone frame');
  expectContained(desktopImage, preview, 'desktop image');
  expectContained(phoneImage, preview, 'phone image');
  expectContained(caption, preview, 'caption');
  expectOverlap(phoneFigure, desktopFigure, 'phone overlaps the desktop lower-left');
  const desktopRect = desktopFigure.getBoundingClientRect();
  const phoneRect = phoneFigure.getBoundingClientRect();
  expect(phoneRect.left, 'phone starts at the desktop lower-left').toBeLessThanOrEqual(
    desktopRect.left + TOLERANCE,
  );
}

function expectDesktopHero(lang: Lang = 'en') {
  const { hero, copy, heading, preview, ctaPrimary, ctaSecondary } = heroParts(lang);
  expectGridColumns(hero, 2);
  expectHeroHeadings(lang);
  expectDuoWiderThanCopy(lang);
  expectVisibleInViewport(hero);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(preview);
  expectVisibleInViewport(ctaPrimary);
  expectVisibleInViewport(ctaSecondary);
  expectNoOverlaps([copy, preview], 'hero copy and device duo');
  expectAlignedRow(copy, preview, 'copy and device duo');
  expectDuoContent(lang);
  expectDuoGeometry(lang);
  expectEqualCtaWidths(lang);
  expectNoHorizontalOverflow();
}

function expectStackedHero(lang: Lang = 'en', viewport: 'mobile' | 'tablet') {
  const { hero, copy, heading, preview, ctaPrimary, ctaSecondary } = heroParts(lang);

  expectGridColumns(hero, 1);
  expectHeroHeadings(lang);
  expectVisibleInViewport(hero);
  expectVisibleInViewport(copy);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(preview);
  expectVisibleInViewport(ctaPrimary);
  expectVisibleInViewport(ctaSecondary);

  const copyRect = copy.getBoundingClientRect();
  const previewRect = preview.getBoundingClientRect();
  expect(previewRect.top, 'device duo stacks below hero copy').toBeGreaterThanOrEqual(
    copyRect.bottom - 1,
  );
  expectWithinHorizontally(preview, copy, 'stacked device duo');
  if (viewport === 'mobile') {
    expect(
      Math.abs(previewRect.left - copyRect.left),
      'device duo shares the hero copy left edge on mobile',
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(previewRect.right - copyRect.right),
      'device duo shares the hero copy right edge on mobile',
    ).toBeLessThanOrEqual(1);
  } else {
    expect(
      Math.abs((previewRect.left + previewRect.right) / 2 - (copyRect.left + copyRect.right) / 2),
      'tablet device duo is centered within the hero copy column',
    ).toBeLessThanOrEqual(TOLERANCE);
    expect(previewRect.width, 'tablet device duo uses its centered 600px slot').toBeLessThanOrEqual(
      600 + TOLERANCE,
    );
  }

  expectDuoContent(lang);
  expectDuoGeometry(lang);
  expectEqualCtaWidths(lang);
  expectNoHorizontalOverflow();
}

export const Mobile = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('en', 'mobile');
    expectLeadSentencesOnSeparateLines('en');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('en', 'tablet');
    expectLeadSentencesOnSeparateLines('en');
  },
};

export const PortugueseMobile = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    expectStackedHero('pt', 'mobile');
    expectLeadSentencesOnSeparateLines('pt');
  },
};

export const PortugueseTablet = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectStackedHero('pt', 'tablet');
    expectLeadSentencesOnSeparateLines('pt');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    expectDesktopHero('en');
    const { status } = duoParts('en');
    expect(
      getComputedStyle(status).backgroundColor,
      'device duo status pill uses the dark panel token',
    ).toBe('rgb(35, 31, 27)');
    expectNoHorizontalOverflow();
  },
};

export const NoProjectImages = {
  args: { lang: 'en' as Lang, projects: heroNoImageProjects },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
    const t = content.en;
    const hero = screen.getByRole('region', { name: t.hero.headline });
    expect(hero).toHaveClass('hero--solo');
    expect(hero.children, 'solo hero only renders the copy column').toHaveLength(1);
    expectGridColumns(hero, 1);
    expect(
      within(hero).queryByRole('complementary', { name: t.hero.workPreview.label }),
    ).toBeNull();
    expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).toBeNull();
    expect(hero.querySelector('.hero-device-duo')).toBeNull();
    expect(hero.querySelector('.terminal-card')).toBeNull();
    expect(hero.querySelectorAll('img')).toHaveLength(0);

    const copy = hero.querySelector<HTMLElement>('.hero-copy');
    if (!copy) {
      throw new Error('Hero is missing its copy column');
    }
    const heading = within(hero).getByRole('heading', { level: 1 });
    const subheading = within(hero).getByRole('heading', { level: 2 });
    const ctaPrimary = within(hero).getByRole('link', { name: t.hero.ctaPrimary });
    const ctaSecondary = within(hero).getByRole('link', { name: t.hero.ctaSecondary });
    expectVisibleInViewport(hero);
    expectVisibleInViewport(copy);
    expectVisibleInViewport(heading);
    expectVisibleInViewport(subheading);
    expectVisibleInViewport(ctaPrimary);
    expectVisibleInViewport(ctaSecondary);
    expectEqualCtaWidths('en');
    expectNoHorizontalOverflow();
  },
};
