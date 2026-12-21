import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content } from '../content/site';
import * as stories from './Header.stories';

const { English, Portuguese } = composeStories(stories);

test('Header English renders navigation, language switch and theme toggle', async () => {
  await renderStory(English);
  const t = content.en;

  const header = screen.getByRole('banner');
  expect(header).toBeInTheDocument();

  expect(within(header).getByRole('link', { name: 'Vitor Misumi' })).toHaveAttribute(
    'href',
    '/en/#top',
  );

  const nav = within(header).getByRole('navigation', { name: t.nav.navLabel });
  const navLinks: Array<[string, string]> = [
    [t.nav.work, '#work'],
    [t.nav.services, '#services'],
    [t.nav.about, '#about'],
    [t.nav.contact, '#contact'],
  ];
  for (const [label, href] of navLinks) {
    expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href);
  }

  const langSwitch = within(header).getByRole('group', { name: t.nav.langLabel });
  const enLink = within(langSwitch).getByRole('link', { name: 'EN' });
  const ptLink = within(langSwitch).getByRole('link', { name: 'PT' });
  expect(enLink).toHaveAttribute('href', '/en/');
  expect(enLink).toHaveAttribute('hreflang', 'en');
  expect(enLink).toHaveAttribute('aria-current', 'page');
  expect(ptLink).toHaveAttribute('href', '/pt/');
  expect(ptLink).toHaveAttribute('hreflang', 'pt');
  expect(ptLink).not.toHaveAttribute('aria-current');

  const toggle = within(header).getByRole('button', { name: t.theme.toDark });
  expect(toggle).toHaveAttribute('type', 'button');
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(toggle).toHaveAttribute('aria-label', t.theme.toDark);
  expect(toggle).toHaveAttribute('title', t.theme.toDark);
  expect(toggle).toHaveAttribute('data-label-to-light', t.theme.toLight);
  expect(toggle).toHaveAttribute('data-label-to-dark', t.theme.toDark);
});

test('Header Portuguese renders translated navigation, language switch and theme toggle', async () => {
  await renderStory(Portuguese);
  const t = content.pt;

  const header = screen.getByRole('banner');
  expect(header).toBeInTheDocument();

  expect(within(header).getByRole('link', { name: 'Vitor Misumi' })).toHaveAttribute(
    'href',
    '/pt/#top',
  );

  const nav = within(header).getByRole('navigation', { name: t.nav.navLabel });
  expect(nav).toBeInTheDocument();
  const navLinks: Array<[string, string]> = [
    [t.nav.work, '#work'],
    [t.nav.services, '#services'],
    [t.nav.about, '#about'],
    [t.nav.contact, '#contact'],
  ];
  for (const [label, href] of navLinks) {
    expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href);
  }
  expect(within(nav).queryByRole('link', { name: content.en.nav.work })).not.toBeInTheDocument();

  const langSwitch = within(header).getByRole('group', { name: t.nav.langLabel });
  const enLink = within(langSwitch).getByRole('link', { name: 'EN' });
  const ptLink = within(langSwitch).getByRole('link', { name: 'PT' });
  expect(enLink).toHaveAttribute('href', '/en/');
  expect(enLink).toHaveAttribute('hreflang', 'en');
  expect(enLink).not.toHaveAttribute('aria-current');
  expect(ptLink).toHaveAttribute('href', '/pt/');
  expect(ptLink).toHaveAttribute('hreflang', 'pt');
  expect(ptLink).toHaveAttribute('aria-current', 'page');

  const toggle = within(header).getByRole('button', { name: t.theme.toDark });
  expect(toggle).toHaveAttribute('type', 'button');
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(toggle).toHaveAttribute('aria-label', t.theme.toDark);
  expect(toggle).toHaveAttribute('title', t.theme.toDark);
  expect(toggle).toHaveAttribute('data-label-to-light', t.theme.toLight);
  expect(toggle).toHaveAttribute('data-label-to-dark', t.theme.toDark);
});
