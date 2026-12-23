import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import type { WorkProject } from '../content/directus';
import { content, type Lang } from '../content/site';
import * as stories from './Hero.stories';
import { heroNoImageProjects, heroPtProjects, heroWorkProjects } from './hero-fixtures';

const { English, Portuguese, NoProjectImages } = composeStories(stories);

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

function assertHero(lang: Lang, otherLang: Lang, projects: WorkProject[]) {
  const t = content[lang];
  const other = content[otherLang];

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toHaveAccessibleName(t.hero.headline);
  expect(heading).toHaveTextContent(t.hero.headline);

  const subheading = screen.getByRole('heading', { level: 2 });
  expect(subheading).toHaveAccessibleName(t.hero.name);
  expect(subheading).toHaveTextContent(t.hero.name);

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toBeInTheDocument();
  expect(hero).not.toHaveClass('hero--solo');
  expect(within(hero).getByText(t.hero.tag)).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.lead)).toBeInTheDocument();

  expect(within(hero).getByRole('link', { name: t.hero.ctaPrimary })).toHaveAttribute(
    'href',
    '#contact',
  );
  expect(within(hero).getByRole('link', { name: t.hero.ctaSecondary })).toHaveAttribute(
    'href',
    '#work',
  );

  const preview = within(hero).getByRole('complementary', {
    name: t.hero.workPreview.label,
  });
  expect(preview).toHaveClass('hero-device-duo');
  expect(preview).toHaveAttribute('aria-label', t.hero.workPreview.label);
  expect(preview).not.toHaveAttribute('aria-label', other.hero.workPreview.label);
  expect(hero.children).toHaveLength(2);
  expect(hero.children[1]).toBe(preview);
  expect(Array.from(preview.children).map((element) => element.className)).toEqual([
    'hero-device-status',
    'hero-device-stage',
    'hero-device-caption',
  ]);
  expect(preview.querySelectorAll('figure')).toHaveLength(2);
  expect(preview.querySelectorAll('figcaption')).toHaveLength(0);

  const status = preview.querySelector<HTMLElement>('.hero-device-status');
  expect(status).not.toBeNull();
  expect(status).toHaveTextContent(t.hero.workPreview.status);
  expect(status).not.toHaveTextContent(other.hero.workPreview.status);
  const dot = status!.querySelector('.hero-device-status-dot');
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute('aria-hidden', 'true');

  const { desktop, phone } = selectedProjects(projects);
  if (!desktop || !phone) {
    throw new Error('Fixture must provide desktop and mobile image projects');
  }

  const desktopFigure = preview.querySelector<HTMLElement>('.hero-device-desktop');
  expect(desktopFigure).not.toBeNull();
  const desktopImage = desktopFigure!.querySelector<HTMLImageElement>('.hero-device-desktop-image');
  expect(desktopImage).not.toBeNull();
  expect(desktopImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${desktop.title}`);
  expect(desktopImage).toHaveAttribute('loading', 'eager');
  expect(desktopImage).toHaveAttribute('fetchpriority', 'high');

  const phoneFigure = preview.querySelector<HTMLElement>('.hero-device-phone');
  expect(phoneFigure).not.toBeNull();
  const phoneImage = phoneFigure!.querySelector<HTMLImageElement>('.hero-device-phone-image');
  expect(phoneImage).not.toBeNull();
  expect(phoneImage).toHaveAttribute('alt', `${t.work.gallery.screenshotAlt} ${phone.title}`);
  expect(phoneImage).toHaveAttribute('loading', 'lazy');

  expect(preview.querySelectorAll('img')).toHaveLength(2);

  const caption = preview.querySelector<HTMLElement>('.hero-device-caption');
  expect(caption).not.toBeNull();
  expect(caption!.textContent?.trim()).toBe(`${desktop.title} + ${phone.title}`);

  for (const image of Array.from(preview.querySelectorAll<HTMLImageElement>('img'))) {
    const alt = image.getAttribute('alt') ?? '';
    expect(alt.startsWith(`${t.work.gallery.screenshotAlt} `)).toBe(true);
    expect(alt).not.toContain(other.work.gallery.screenshotAlt);
  }

  expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).not.toBeInTheDocument();
  expect(hero.querySelector('.terminal-card')).toBeNull();
  expect(within(hero).queryByText(other.hero.headline)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.lead)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.workPreview.label)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.workPreview.status)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.ctaPrimary)).not.toBeInTheDocument();
  expect(within(hero).queryByText(other.hero.ctaSecondary)).not.toBeInTheDocument();
  expect(hero).not.toHaveTextContent(other.hero.headline);
  expect(hero).not.toHaveTextContent(other.hero.lead);
  expect(hero).not.toHaveTextContent(other.hero.workPreview.label);
  expect(hero).not.toHaveTextContent(other.hero.workPreview.status);
}

test('Hero English renders heading, name, copy, CTAs and device duo preview', async () => {
  await renderStory(English);
  assertHero('en', 'pt', heroWorkProjects);
});

test('Hero Portuguese renders translated heading, name, copy, CTAs and device duo preview', async () => {
  await renderStory(Portuguese);
  assertHero('pt', 'en', heroPtProjects);
});

test('Hero falls back to a single column when no project has images', async () => {
  expect(heroNoImageProjects.every((project) => project.images.length === 0)).toBe(true);
  await renderStory(NoProjectImages);
  const t = content.en;

  const hero = screen.getByRole('region', { name: t.hero.headline });
  expect(hero).toHaveClass('hero');
  expect(hero).toHaveClass('hero--solo');
  expect(hero.children).toHaveLength(1);
  expect(hero.querySelector('.hero-device-duo')).toBeNull();
  expect(
    within(hero).queryByRole('complementary', { name: t.hero.workPreview.label }),
  ).not.toBeInTheDocument();
  expect(within(hero).queryByRole('complementary', { name: 'Terminal' })).not.toBeInTheDocument();
  expect(hero.querySelector('.terminal-card')).toBeNull();
  expect(hero.querySelectorAll('img')).toHaveLength(0);

  expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent(t.hero.headline);
  expect(within(hero).getByRole('heading', { level: 2 })).toHaveTextContent(t.hero.name);
  expect(within(hero).getByText(t.hero.tag)).toBeInTheDocument();
  expect(within(hero).getByText(t.hero.lead)).toBeInTheDocument();
  expect(within(hero).getByRole('link', { name: t.hero.ctaPrimary })).toHaveAttribute(
    'href',
    '#contact',
  );
  expect(within(hero).getByRole('link', { name: t.hero.ctaSecondary })).toHaveAttribute(
    'href',
    '#work',
  );
});
