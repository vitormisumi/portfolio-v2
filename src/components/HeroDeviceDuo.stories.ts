import type { WorkProject } from '../content/directus';
import type { Lang } from '../content/site';
import { content } from '../content/site';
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
import { directusAssetUrl } from '../content/directus';
import { expect, screen, within } from 'storybook/test';
import HeroDeviceDuo from './HeroDeviceDuo.astro';
import {
  heroDesktopOnlyProjects,
  heroMobileOnlyProjects,
  heroNoImageProjects,
  heroPtProjects,
  heroWorkProjects,
} from './hero-fixtures';

const meta = {
  title: 'Components/HeroDeviceDuo',
  component: HeroDeviceDuo,
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  argTypes: {
    lang: {
      control: 'inline-radio' as const,
      options: ['en', 'pt'],
    },
  },
};

export default meta;

const DESKTOP_WIDTH = 1280;
const DESKTOP_SIZES = '(min-width: 960px) 460px, (min-width: 600px) 600px, 80vw';
const PHONE_WIDTH = 360;
const PHONE_SIZES = '(min-width: 600px) 112px, 92px';
const TOLERANCE = 1;

const heroDeviceColumnDecorator = (Story: () => string) =>
  `<div class="hero-device-story-column">${Story()}</div>`;

function scaledHeight(image: { width: number; height: number }, width: number): number {
  return Math.round((width * image.height) / image.width);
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

interface DuoParts {
  aside: HTMLElement;
  status: HTMLElement;
  caption: HTMLElement;
  desktopFigure: HTMLElement | null;
  phoneFigure: HTMLElement | null;
  desktopImage: HTMLImageElement | null;
  phoneImage: HTMLImageElement | null;
}

function getDuo(lang: Lang): DuoParts {
  const label = content[lang].hero.workPreview.label;
  const aside = screen.getByRole('complementary', { name: label });
  const status = aside.querySelector<HTMLElement>('.hero-device-status');
  const caption = aside.querySelector<HTMLElement>('.hero-device-caption');
  if (!status || !caption) {
    throw new Error('Hero device duo is missing its status pill or caption');
  }
  return {
    aside,
    status,
    caption,
    desktopFigure: aside.querySelector<HTMLElement>('.hero-device-desktop'),
    phoneFigure: aside.querySelector<HTMLElement>('.hero-device-phone'),
    desktopImage: aside.querySelector<HTMLImageElement>('.hero-device-desktop-image'),
    phoneImage: aside.querySelector<HTMLImageElement>('.hero-device-phone-image'),
  };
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
  expect(rect.left, `${label} left fits its aside`).toBeGreaterThanOrEqual(
    containerRect.left - tolerance,
  );
  expect(rect.right, `${label} right fits its aside`).toBeLessThanOrEqual(
    containerRect.right + tolerance,
  );
  expect(rect.top, `${label} top fits its aside`).toBeGreaterThanOrEqual(
    containerRect.top - tolerance,
  );
  expect(rect.bottom, `${label} bottom fits its aside`).toBeLessThanOrEqual(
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

function expectDuoContent(lang: Lang, projects: WorkProject[]): DuoParts {
  const t = content[lang];
  const other = content[lang === 'en' ? 'pt' : 'en'];
  const { aside, status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage } =
    getDuo(lang);

  expectVisibleInViewport(aside);
  expect(aside.tagName, 'duo is a static aside').toBe('ASIDE');
  expect(aside).toHaveClass('hero-device-duo');
  expect(aside).toHaveAttribute('aria-label', t.hero.workPreview.label);
  expect(within(aside).queryByRole('link')).toBeNull();
  expect(within(aside).queryByRole('button')).toBeNull();
  expect(aside.querySelectorAll('a, [href], button, script, dialog')).toHaveLength(0);
  expect(document.querySelector('.hero-work-preview')).toBeNull();
  expect(aside.querySelector('.hero-work-thumbs, .hero-work-thumb, .hero-work-label')).toBeNull();

  expectVisible(status);
  expect(status).toHaveTextContent(t.hero.workPreview.status);
  expect(aside).not.toHaveTextContent(other.hero.workPreview.status);
  expect(aside).not.toHaveAttribute('aria-label', other.hero.workPreview.label);
  const dot = status.querySelector<HTMLElement>('.hero-device-status-dot');
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute('aria-hidden', 'true');

  const { desktop, phone } = selectedProjects(projects);

  if (desktop) {
    if (!desktopFigure || !desktopImage) {
      throw new Error('Hero device duo is missing the desktop figure');
    }
    const image = desktop.images[0]!;
    expectVisible(desktopFigure);
    expectVisible(desktopImage);
    expect(desktopImage).toHaveAttribute(
      'src',
      directusAssetUrl(image.id, { width: DESKTOP_WIDTH }),
    );
    expect(desktopImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${desktop.title}`);
    expect(desktopImage).toHaveAttribute('width', String(DESKTOP_WIDTH));
    expect(desktopImage).toHaveAttribute('height', String(scaledHeight(image, DESKTOP_WIDTH)));
    expect(desktopImage).toHaveAttribute('sizes', DESKTOP_SIZES);
    expect(desktopImage).toHaveAttribute('loading', 'eager');
    expect(desktopImage).toHaveAttribute('fetchpriority', 'high');
    expect(desktopImage).toHaveAttribute('decoding', 'async');
  } else {
    expect(desktopFigure).toBeNull();
    expect(desktopImage).toBeNull();
  }

  if (phone) {
    if (!phoneFigure || !phoneImage) {
      throw new Error('Hero device duo is missing the phone figure');
    }
    const image = phone.images[0]!;
    expectVisible(phoneFigure);
    expectVisible(phoneImage);
    expect(phoneImage).toHaveAttribute('src', directusAssetUrl(image.id, { width: PHONE_WIDTH }));
    expect(phoneImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${phone.title}`);
    expect(phoneImage).toHaveAttribute('width', String(PHONE_WIDTH));
    expect(phoneImage).toHaveAttribute('height', String(scaledHeight(image, PHONE_WIDTH)));
    expect(phoneImage).toHaveAttribute('sizes', PHONE_SIZES);
    expect(phoneImage).toHaveAttribute('loading', 'lazy');
    expect(phoneImage).toHaveAttribute('decoding', 'async');
    expect(phoneImage).not.toHaveAttribute('fetchpriority', 'high');
  } else {
    expect(phoneFigure).toBeNull();
    expect(phoneImage).toBeNull();
  }

  expectVisible(caption);
  expect(caption.textContent?.trim()).toBe(
    [desktop?.title, phone?.title].filter(Boolean).join(' + '),
  );

  for (const image of Array.from(aside.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }

  return { aside, status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage };
}

function expectDuoGeometry(lang: Lang, viewport: 'mobile' | 'tablet' | 'desktop'): void {
  const { aside, status, caption, desktopFigure, phoneFigure, desktopImage, phoneImage } =
    getDuo(lang);
  const asideRect = aside.getBoundingClientRect();
  expectContained(status, aside, 'status pill');
  if (desktopFigure) expectContained(desktopFigure, aside, 'desktop frame');
  if (phoneFigure) expectContained(phoneFigure, aside, 'phone frame');
  expectContained(caption, aside, 'caption');
  expect(getComputedStyle(caption).textAlign, 'caption stays right-aligned').toBe('right');
  if (desktopFigure && phoneFigure) {
    expectOverlap(phoneFigure, desktopFigure, 'phone overlaps the desktop lower-left');
    const desktopRect = desktopFigure.getBoundingClientRect();
    const phoneRect = phoneFigure.getBoundingClientRect();
    expect(phoneRect.left, 'phone starts at the desktop lower-left').toBeLessThanOrEqual(
      desktopRect.left + TOLERANCE,
    );
    expect(
      (phoneRect.top + phoneRect.bottom) / 2,
      'phone overlaps the desktop lower half',
    ).toBeGreaterThan((desktopRect.top + desktopRect.bottom) / 2);
  }
  if (desktopImage) {
    expectContained(desktopImage, aside, 'desktop image');
    const imageWidth = desktopImage.getBoundingClientRect().width;
    if (viewport === 'desktop') {
      expect(asideRect.width, 'desktop story column width').toBeLessThanOrEqual(520 + TOLERANCE);
      expect(imageWidth, 'desktop image fits the 460px desktop slot').toBeLessThanOrEqual(460);
      expect(imageWidth, 'desktop image fills the desktop slot').toBeGreaterThanOrEqual(400);
      if (desktopFigure) {
        expect(
          asideRect.right - desktopFigure.getBoundingClientRect().right,
          'desktop frame is right-aligned in the aside',
        ).toBeLessThanOrEqual(24 + TOLERANCE);
      }
    } else if (viewport === 'tablet') {
      expect(asideRect.width, 'stacked duo fits the 600px tablet slot').toBeLessThanOrEqual(
        600 + TOLERANCE,
      );
      expect(
        Math.abs((asideRect.left + asideRect.right) / 2 - window.innerWidth / 2),
        'stacked duo is centered in the viewport',
      ).toBeLessThanOrEqual(TOLERANCE);
      expect(imageWidth, 'desktop image fits the 600px tablet slot').toBeLessThanOrEqual(600);
      expect(
        imageWidth,
        'tablet desktop image is sized for the stacked slot',
      ).toBeGreaterThanOrEqual(470);
    } else {
      expect(imageWidth, 'mobile desktop image fits its aside').toBeLessThanOrEqual(
        asideRect.width + TOLERANCE,
      );
    }
  }
  if (desktopImage) expectVisible(desktopImage);
  if (phoneImage) expectVisible(phoneImage);

  const statusStyle = getComputedStyle(status);
  const below = desktopFigure ?? phoneFigure;
  if (viewport === 'mobile') {
    expect(statusStyle.position, 'status pill flows above devices on mobile').toBe('static');
  } else {
    expect(statusStyle.position, 'status pill floats above the stage on desktop').toBe('absolute');
  }
  if (below) {
    expect(
      status.getBoundingClientRect().bottom,
      'status pill clears the devices below it',
    ).toBeLessThanOrEqual(below.getBoundingClientRect().top + TOLERANCE);
  }

  expectNoHorizontalOverflow();
}

export const English = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  decorators: [heroDeviceColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDuoContent('en', heroWorkProjects);
    expectDuoGeometry('en', 'desktop');
  },
};

export const Portuguese = {
  args: { lang: 'pt' as Lang, projects: heroPtProjects },
  decorators: [heroDeviceColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDuoContent('pt', heroPtProjects);
    expectDuoGeometry('pt', 'desktop');
  },
};

export const Mobile = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { phoneFigure } = expectDuoContent('en', heroWorkProjects);
    expectDuoGeometry('en', 'mobile');
    if (!phoneFigure) throw new Error('Mobile duo is missing its phone frame');
    expect(getComputedStyle(phoneFigure).width, 'phone narrows to 92px on mobile').toBe('92px');
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    expectDuoContent('en', heroWorkProjects);
    expectDuoGeometry('en', 'tablet');
  },
};

export const Dark = {
  args: { lang: 'en' as Lang, projects: heroWorkProjects },
  globals: darkGlobals,
  decorators: [heroDeviceColumnDecorator],
  play: async () => {
    await settleLayout();
    expectDarkTheme();
    const { aside, status } = expectDuoContent('en', heroWorkProjects);
    expectDuoGeometry('en', 'desktop');
    expect(getComputedStyle(status).backgroundColor, 'status pill uses dark panel').toBe(
      'rgb(35, 31, 27)',
    );
    expect(getComputedStyle(aside).backgroundColor, 'duo floats without outer panel').toBe(
      'rgba(0, 0, 0, 0)',
    );
  },
};

export const DesktopOnly = {
  args: { lang: 'en' as Lang, projects: heroDesktopOnlyProjects },
  decorators: [heroDeviceColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const { aside, phoneFigure, phoneImage, desktopFigure } = expectDuoContent(
      'en',
      heroDesktopOnlyProjects,
    );
    expect(desktopFigure).not.toBeNull();
    expect(phoneFigure).toBeNull();
    expect(phoneImage).toBeNull();
    expect(aside).toHaveClass('hero-device-duo--desktop-only');
    expect(aside).not.toHaveClass('hero-device-duo--mobile-only');
    expectDuoGeometry('en', 'desktop');
  },
};

export const MobileOnly = {
  args: { lang: 'en' as Lang, projects: heroMobileOnlyProjects },
  decorators: [heroDeviceColumnDecorator],
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const { aside, desktopFigure, desktopImage, phoneFigure } = expectDuoContent(
      'en',
      heroMobileOnlyProjects,
    );
    expect(desktopFigure).toBeNull();
    expect(desktopImage).toBeNull();
    if (!phoneFigure) throw new Error('Mobile-only duo is missing its phone frame');
    expect(aside).toHaveClass('hero-device-duo--mobile-only');
    expect(aside).not.toHaveClass('hero-device-duo--desktop-only');
    expect(getComputedStyle(phoneFigure).position, 'mobile-only phone is not overlay').toBe(
      'static',
    );
    const asideRect = aside.getBoundingClientRect();
    const phoneRect = phoneFigure.getBoundingClientRect();
    expect(
      phoneRect.width,
      'mobile-only phone is centered at a readable size',
    ).toBeGreaterThanOrEqual(160);
    expect(
      Math.abs((phoneRect.left + phoneRect.right) / 2 - (asideRect.left + asideRect.right) / 2),
      'mobile-only phone is centered in the aside',
    ).toBeLessThanOrEqual(TOLERANCE);
    expectDuoGeometry('en', 'desktop');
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
    expect(document.querySelector('.hero-device-duo')).toBeNull();
    expect(document.querySelectorAll('img')).toHaveLength(0);
    expectNoHorizontalOverflow();
  },
};
