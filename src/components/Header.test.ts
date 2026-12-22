import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type SiteContent } from '../content/site';
import { MODES, PALETTES } from '../scripts/theme';
import * as stories from './Header.stories';

const { English, Portuguese } = composeStories(stories);

const schemeOrder = ['bone', 'grey', 'blueprint', 'copper'] as const;

function expectThemePicker(header: HTMLElement, t: SiteContent, schemeNames: readonly string[]) {
  const trigger = within(header).getByRole('button', { name: t.theme.label });
  expect(trigger).toHaveAttribute('type', 'button');
  expect(trigger).toHaveAttribute('aria-label', t.theme.label);
  expect(trigger).toHaveAttribute('title', t.theme.label);
  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).not.toHaveAttribute('aria-pressed');

  const panel = header.querySelector<HTMLElement>('.theme-panel');
  if (!panel) {
    throw new Error('Header is missing its theme panel');
  }
  expect(panel).toHaveAttribute('role', 'dialog');
  expect(panel).toHaveAttribute('aria-label', t.theme.panelLabel);
  expect(panel).toHaveAttribute('hidden');
  expect(trigger).toHaveAttribute('aria-controls', panel.id);
  expect(panel.id).toMatch(/^theme-panel-(en|pt)-[a-z0-9]+$/);

  const groups = Array.from(panel.querySelectorAll<HTMLFieldSetElement>('fieldset.theme-group'));
  expect(groups).toHaveLength(2);
  expect(groups.map((group) => group.querySelector('legend')?.textContent?.trim())).toEqual([
    t.theme.modeLabel,
    t.theme.schemeLabel,
  ]);

  const modeGroup = groups[0];
  const modeOptions = modeGroup.querySelector('.theme-mode-options');
  expect(modeOptions).not.toBeNull();
  const modeRadios = Array.from(
    modeOptions!.querySelectorAll<HTMLInputElement>('input[type="radio"][name="theme-mode"]'),
  );
  expect(modeRadios.map((input) => input.value)).toEqual([...MODES]);
  for (const mode of MODES) {
    const input = modeOptions!.querySelector<HTMLInputElement>(
      `input[type="radio"][name="theme-mode"][value="${mode}"]`,
    );
    expect(input).not.toBeNull();
    expect(input).toHaveAttribute('value', mode);
    expect(input!.checked, `${mode} radio checked`).toBe(mode === 'system');
    expect(input!.labels?.[0]?.textContent?.trim()).toBe(t.theme.modes[mode]);
  }

  const schemeGroup = groups[1];
  const schemeOptions = schemeGroup.querySelector('.theme-scheme-options');
  expect(schemeOptions).not.toBeNull();
  expect([...PALETTES]).toEqual([...schemeOrder]);
  expect(Object.keys(t.theme.schemes)).toEqual([...schemeOrder]);
  const schemeRadios = Array.from(
    schemeOptions!.querySelectorAll<HTMLInputElement>('input[type="radio"][name="theme-palette"]'),
  );
  expect(schemeRadios.map((input) => input.value)).toEqual([...schemeOrder]);
  for (const palette of schemeOrder) {
    const index = schemeOrder.indexOf(palette);
    const expectedName = schemeNames[index]!;
    const input = schemeOptions!.querySelector<HTMLInputElement>(
      `input[type="radio"][name="theme-palette"][value="${palette}"]`,
    );
    expect(input).not.toBeNull();
    expect(input).toHaveAttribute('value', palette);
    expect(input!.checked, `${palette} radio checked`).toBe(palette === 'bone');
    expect(input!.labels?.[0]?.textContent?.trim()).toBe(expectedName);
    expect(t.theme.schemes[palette]).toBe(expectedName);
    const label = input!.closest('label');
    expect(label).toHaveClass('theme-scheme-option');
    expect(label).toHaveAttribute('data-palette', palette);
    expect(label?.textContent?.trim()).toBe(expectedName);
    expect(label?.querySelectorAll('.theme-swatch')).toHaveLength(1);
    expect(label?.querySelectorAll('.theme-swatch-half')).toHaveLength(0);
  }

  expect(header.querySelector('.theme-toggle')).toBeNull();
  expect(header.querySelector('.icon-moon')).toBeNull();
  expect(header.querySelector('.icon-sun')).toBeNull();
}

function expectMenuToggle(header: HTMLElement, t: SiteContent): HTMLElement {
  const toggle = within(header).getByRole('button', { name: t.nav.menu });
  expect(toggle).toHaveClass('menu-toggle');
  expect(toggle).toHaveAttribute('type', 'button');
  expect(toggle).toHaveAttribute('aria-label', t.nav.menu);
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).not.toHaveAttribute('aria-pressed');

  const icon = toggle.querySelector('svg');
  if (!icon) {
    throw new Error('Menu toggle is missing its icon');
  }
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  expect(icon).toHaveAttribute('focusable', 'false');

  const menu = header.querySelector<HTMLElement>('.site-menu');
  if (!menu) {
    throw new Error('Header is missing its site menu wrapper');
  }
  expect(menu.id).toMatch(/^site-menu-(en|pt)-[a-z0-9]+$/);
  expect(toggle).toHaveAttribute('aria-controls', menu.id);
  expect(menu.querySelector('.site-nav')).not.toBeNull();
  expect(menu.querySelector('.lang-switch')).not.toBeNull();
  return menu;
}

test('Header English renders navigation, language switch and theme picker', async () => {
  await renderStory(English);
  const t = content.en;

  const header = screen.getByRole('banner');
  expect(header).toBeInTheDocument();

  expect(within(header).getByRole('link', { name: 'Vitor Misumi' })).toHaveAttribute(
    'href',
    '/en/#top',
  );

  const menu = expectMenuToggle(header, t);
  const nav = within(menu).getByRole('navigation', { name: t.nav.navLabel });
  const navLinks: Array<[string, string]> = [
    [t.nav.work, '#work'],
    [t.nav.services, '#services'],
    [t.nav.about, '#about'],
    [t.nav.contact, '#contact'],
  ];
  for (const [label, href] of navLinks) {
    expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href);
  }

  const langSwitch = within(menu).getByRole('group', { name: t.nav.langLabel });
  const enLink = within(langSwitch).getByRole('link', { name: 'EN' });
  const ptLink = within(langSwitch).getByRole('link', { name: 'PT' });
  expect(enLink).toHaveAttribute('href', '/en/');
  expect(enLink).toHaveAttribute('hreflang', 'en');
  expect(enLink).toHaveAttribute('aria-current', 'page');
  expect(ptLink).toHaveAttribute('href', '/pt/');
  expect(ptLink).toHaveAttribute('hreflang', 'pt');
  expect(ptLink).not.toHaveAttribute('aria-current');

  expectThemePicker(header, t, ['Bone & Forest', 'Graphite & Silver', 'Blueprint', 'Ink & Copper']);
});

test('Header Portuguese renders translated navigation, language switch and theme picker', async () => {
  await renderStory(Portuguese);
  const t = content.pt;

  const header = screen.getByRole('banner');
  expect(header).toBeInTheDocument();

  expect(within(header).getByRole('link', { name: 'Vitor Misumi' })).toHaveAttribute(
    'href',
    '/pt/#top',
  );

  const menu = expectMenuToggle(header, t);
  const nav = within(menu).getByRole('navigation', { name: t.nav.navLabel });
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

  const langSwitch = within(menu).getByRole('group', { name: t.nav.langLabel });
  const enLink = within(langSwitch).getByRole('link', { name: 'EN' });
  const ptLink = within(langSwitch).getByRole('link', { name: 'PT' });
  expect(enLink).toHaveAttribute('href', '/en/');
  expect(enLink).toHaveAttribute('hreflang', 'en');
  expect(enLink).not.toHaveAttribute('aria-current');
  expect(ptLink).toHaveAttribute('href', '/pt/');
  expect(ptLink).toHaveAttribute('hreflang', 'pt');
  expect(ptLink).toHaveAttribute('aria-current', 'page');

  expectThemePicker(header, t, [
    'Marfim e Floresta',
    'Grafite e Prata',
    'Blueprint',
    'Tinta e Cobre',
  ]);
});
