import { screen, within } from '@testing-library/dom';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { directusAssetUrl, type WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './HeroDeviceDuo.stories';
import {
  heroDesktopOnlyProjects,
  heroMobileOnlyProjects,
  heroNoImageProjects,
  heroPtProjects,
  heroWorkProjects,
} from './hero-fixtures';

const { English, Portuguese, NoImages, DesktopOnly, MobileOnly } = composeStories(stories);

const DESKTOP_WIDTH = 1280;
const DESKTOP_SIZES = '(min-width: 960px) 460px, (min-width: 600px) 600px, 80vw';
const PHONE_WIDTH = 360;
const PHONE_SIZES = '(min-width: 600px) 112px, 92px';

const componentSource = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), 'HeroDeviceDuo.astro'),
  'utf8',
);

function scaledHeight(image: { width: number; height: number }, width: number): number {
  return Math.round((width * image.height) / image.width);
}

function sourceWidths(name: 'DESKTOP_LAYOUT' | 'PHONE_LAYOUT'): number[] {
  const match = componentSource.match(
    new RegExp(`${name}: ImageLayout = \\{[\\s\\S]*?widths:\\s*\\[([^\\]]+)\\]`),
  );
  if (!match) {
    throw new Error(`Could not find ${name} widths in component source`);
  }
  return match[1]!.split(',').map((value) => Number(value.trim()));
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

function assertDuo(lang: Lang, otherLang: Lang, projects: WorkProject[]) {
  const t = content[lang];
  const other = content[otherLang];
  const label = t.hero.workPreview.label;
  const status = t.hero.workPreview.status;

  const aside = screen.getByRole('complementary', { name: label });
  expect(aside.tagName).toBe('ASIDE');
  expect(aside).toHaveClass('hero-device-duo');
  expect(aside).toHaveAttribute('aria-label', label);
  expect(aside).not.toHaveClass('hero-device-duo--desktop-only');
  expect(aside).not.toHaveClass('hero-device-duo--mobile-only');

  const statusEl = aside.querySelector('.hero-device-status');
  expect(statusEl).not.toBeNull();
  expect(statusEl).toHaveTextContent(status);
  expect(statusEl).not.toHaveTextContent(other.hero.workPreview.status);
  const dot = statusEl!.querySelector('.hero-device-status-dot');
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute('aria-hidden', 'true');
  expect(dot).toHaveTextContent('●');

  expect(aside).not.toHaveAttribute('aria-label', other.hero.workPreview.label);
  expect(aside).not.toHaveTextContent(other.hero.workPreview.label);
  expect(aside).not.toHaveTextContent(other.hero.workPreview.status);

  expect(aside.querySelectorAll('a, [href], button, script, dialog')).toHaveLength(0);
  expect(within(aside).queryByRole('link')).not.toBeInTheDocument();
  expect(within(aside).queryByRole('button')).not.toBeInTheDocument();
  expect(document.querySelector('.hero-work-preview')).toBeNull();
  expect(aside.querySelector('.hero-work-thumbs, .hero-work-thumb, .hero-work-label')).toBeNull();

  const { desktop, phone } = selectedProjects(projects);
  if (!desktop || !phone) {
    throw new Error('Fixture must provide both desktop and mobile image projects');
  }

  const desktopFigure = aside.querySelector('.hero-device-desktop');
  expect(desktopFigure).not.toBeNull();
  const desktopImage = desktop.images[0]!;
  const desktopImg = desktopFigure!.querySelector<HTMLImageElement>('.hero-device-desktop-image');
  expect(desktopImg).not.toBeNull();
  expect(desktopImg).toHaveAttribute(
    'src',
    directusAssetUrl(desktopImage.id, { width: DESKTOP_WIDTH }),
  );
  expect(desktopImg).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${desktop.title}`);
  expect(desktopImg).toHaveAttribute('width', String(DESKTOP_WIDTH));
  expect(desktopImg).toHaveAttribute('height', String(scaledHeight(desktopImage, DESKTOP_WIDTH)));
  expect(desktopImg).toHaveAttribute('sizes', DESKTOP_SIZES);
  expect(desktopImg).toHaveAttribute('loading', 'eager');
  expect(desktopImg).toHaveAttribute('fetchpriority', 'high');
  expect(desktopImg).toHaveAttribute('decoding', 'async');

  const phoneFigure = aside.querySelector('.hero-device-phone');
  expect(phoneFigure).not.toBeNull();
  const phoneImage = phone.images[0]!;
  const phoneImg = phoneFigure!.querySelector<HTMLImageElement>('.hero-device-phone-image');
  expect(phoneImg).not.toBeNull();
  expect(phoneImg).toHaveAttribute('src', directusAssetUrl(phoneImage.id, { width: PHONE_WIDTH }));
  expect(phoneImg).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${phone.title}`);
  expect(phoneImg).toHaveAttribute('width', String(PHONE_WIDTH));
  expect(phoneImg).toHaveAttribute('height', String(scaledHeight(phoneImage, PHONE_WIDTH)));
  expect(phoneImg).toHaveAttribute('sizes', PHONE_SIZES);
  expect(phoneImg).toHaveAttribute('loading', 'lazy');
  expect(phoneImg).toHaveAttribute('decoding', 'async');
  expect(phoneImg).not.toHaveAttribute('fetchpriority', 'high');

  expect(aside.querySelectorAll('img')).toHaveLength(2);

  const caption = aside.querySelector('.hero-device-caption');
  expect(caption).not.toBeNull();
  expect(caption!.textContent?.trim()).toBe(`${desktop.title} + ${phone.title}`);

  for (const image of Array.from(aside.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }
}

test('Hero device duo copy is localized in English and Portuguese', () => {
  expect(content.en.hero.workPreview).toEqual({
    label: 'Recent work',
    status: 'Available for new projects',
  });
  expect(content.pt.hero.workPreview).toEqual({
    label: 'Trabalhos recentes',
    status: 'Disponível para novos projetos',
  });
});

test('Hero device duo English selects desktop and mobile projects with localized labels', async () => {
  await renderStory(English);
  assertDuo('en', 'pt', heroWorkProjects);
});

test('Hero device duo Portuguese renders localized status, captions and alt text', async () => {
  await renderStory(Portuguese);
  assertDuo('pt', 'en', heroPtProjects);
});

test('Hero device duo DesktopOnly renders only the desktop device with its modifier', async () => {
  expect(heroDesktopOnlyProjects.every((project) => project.imagesFrame === 'desktop')).toBe(true);
  await renderStory(DesktopOnly);
  const t = content.en;
  const aside = screen.getByRole('complementary', { name: t.hero.workPreview.label });
  expect(aside).toHaveClass('hero-device-duo--desktop-only');
  expect(aside).not.toHaveClass('hero-device-duo--mobile-only');
  expect(aside.querySelector('.hero-device-desktop')).not.toBeNull();
  expect(aside.querySelector('.hero-device-phone')).toBeNull();
  expect(aside.querySelectorAll('img')).toHaveLength(1);
  const caption = aside.querySelector('.hero-device-caption');
  expect(caption!.textContent?.trim()).toBe(
    selectedProjects(heroDesktopOnlyProjects).desktop!.title,
  );
  expect(caption).not.toHaveTextContent(' + ');
});

test('Hero device duo MobileOnly renders only the centered phone with its modifier', async () => {
  expect(heroMobileOnlyProjects.some((project) => project.imagesFrame === 'mobile')).toBe(true);
  expect(
    heroMobileOnlyProjects.some(
      (project) => project.imagesFrame === 'desktop' && project.images.length > 0,
    ),
  ).toBe(false);
  await renderStory(MobileOnly);
  const t = content.en;
  const aside = screen.getByRole('complementary', { name: t.hero.workPreview.label });
  expect(aside).toHaveClass('hero-device-duo--mobile-only');
  expect(aside).not.toHaveClass('hero-device-duo--desktop-only');
  expect(aside.querySelector('.hero-device-desktop')).toBeNull();
  expect(aside.querySelector('.hero-device-phone')).not.toBeNull();
  expect(aside.querySelectorAll('img')).toHaveLength(1);
  const caption = aside.querySelector('.hero-device-caption');
  expect(caption!.textContent?.trim()).toBe(selectedProjects(heroMobileOnlyProjects).phone!.title);
  expect(caption).not.toHaveTextContent(' + ');
});

test('Hero device duo renders nothing when no project has images', async () => {
  expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
  await renderStory(NoImages);
  expect(document.querySelector('.hero-device-duo')).toBeNull();
  expect(
    screen.queryByRole('complementary', { name: content.en.hero.workPreview.label }),
  ).not.toBeInTheDocument();
  expect(document.querySelectorAll('img')).toHaveLength(0);
});

test('Hero device duo configures exact responsive image width arrays and sizes', () => {
  // The Storybook image service returns an empty srcset
  // (`getSrcSet() { return []; }` in @storybook-astro/framework), so rendered
  // portable stories cannot expose srcset descriptors. Assert the exact
  // configured widths arrays and sizes here, and the rendered src/sizes/
  // loading/fetchpriority attributes in the rendered-DOM tests above.
  expect(sourceWidths('DESKTOP_LAYOUT')).toEqual([360, 480, 640, 800, 960, 1280]);
  expect(sourceWidths('PHONE_LAYOUT')).toEqual([160, 240, 360]);
  expect(componentSource).toMatch(
    /sizes:\s*['"]\(min-width: 960px\) 460px, \(min-width: 600px\) 600px, 80vw['"]/,
  );
  expect(componentSource).toMatch(/sizes:\s*['"]\(min-width: 600px\) 112px, 92px['"]/);
  expect(componentSource).toMatch(/loading=["']eager["']/);
  expect(componentSource).toMatch(/fetchpriority=["']high["']/);
  expect(componentSource).toMatch(/loading=["']lazy["']/);
});

test('Hero device duo markup has no links, buttons, dialogs or client scripts', () => {
  expect(componentSource).not.toMatch(/<a\b|<button\b|<script\b|<dialog\b|is:client|client:/);
});
