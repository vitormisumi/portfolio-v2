import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen } from 'storybook/test';
import Contact from './Contact.astro';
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
  title: 'Components/Contact',
  component: Contact,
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

function contactParts() {
  const t = content.en.contact;
  const section = screen.getByRole('region', { name: t.title });
  const heading = screen.getByRole('heading', { level: 2, name: t.title });
  const grid = section.querySelector<HTMLElement>('.contact-grid');
  const form = section.querySelector<HTMLFormElement>('form.contact-form');
  const aside = section.querySelector<HTMLElement>('.contact-aside');
  const submit = form?.querySelector<HTMLButtonElement>('button.contact-submit');
  if (!grid || !form || !aside || !submit) {
    throw new Error('Contact is missing its grid, form, aside or submit button');
  }
  const fields = Array.from(form.querySelectorAll<HTMLElement>('.form-input'));
  const socials = Array.from(section.querySelectorAll<HTMLElement>('.contact-social'));
  if (fields.length !== 3 || socials.length !== 2) {
    throw new Error('Contact is missing its form fields or social links');
  }
  return { t, section, heading, grid, form, aside, submit, fields, socials };
}

function expectContactContent() {
  expectNoHorizontalOverflow();
  const parts = contactParts();
  const { section, heading, form, aside, submit, fields, socials } = parts;

  expectVisibleInViewport(section);
  expectVisibleInViewport(heading);
  expectVisibleInViewport(form);
  expectVisibleInViewport(aside);
  expectVisibleInViewport(submit);
  for (const field of fields) {
    expectVisibleInViewport(field);
  }
  for (const social of socials) {
    expectVisibleInViewport(social);
  }

  return parts;
}

function expectStackedContact(viewport: 'mobile' | 'tablet') {
  const { grid, form, aside, submit } = expectContactContent();

  expectGridColumns(grid, 1);
  const formRect = form.getBoundingClientRect();
  const asideRect = aside.getBoundingClientRect();
  expect(asideRect.top, `${viewport} contact aside stacks below the form`).toBeGreaterThanOrEqual(
    formRect.bottom - 1,
  );
  expect(Math.abs(asideRect.left - formRect.left), 'contact column shares the left edge').toBeLessThanOrEqual(
    1,
  );

  expectNoHorizontalOverflow();
  return { form, submit };
}

function expectSideBySideContact() {
  const { grid, form, aside, submit, section, fields } = expectContactContent();

  expectGridColumns(grid, 2);
  const formRect = form.getBoundingClientRect();
  const asideRect = aside.getBoundingClientRect();
  expect(asideRect.left, 'contact aside sits beside the form').toBeGreaterThanOrEqual(
    formRect.right - 1,
  );
  expect(Math.abs(asideRect.top - formRect.top), 'contact columns align at the top').toBeLessThanOrEqual(
    2,
  );

  expect(
    ['flex-start', 'flow-start', 'start'],
    'desktop submit keeps its intrinsic start alignment',
  ).toContain(getComputedStyle(submit).alignSelf);
  expect(
    submit.getBoundingClientRect().width,
    'desktop submit is narrower than the form',
  ).toBeLessThan(formRect.width - 10);

  expectNoHorizontalOverflow();
  return { form, submit, section, fields };
}

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { form, submit } = expectStackedContact('mobile');

    expect(getComputedStyle(submit).alignSelf, 'mobile submit stretches to the form width').toBe(
      'stretch',
    );
    expect(
      Math.abs(submit.getBoundingClientRect().width - form.getBoundingClientRect().width),
      'mobile submit fills the form width',
    ).toBeLessThanOrEqual(2);
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    const { form, submit } = expectStackedContact('tablet');

    expect(
      ['flex-start', 'flow-start', 'start'],
      'tablet submit keeps its intrinsic start alignment',
    ).toContain(getComputedStyle(submit).alignSelf);
    expect(
      submit.getBoundingClientRect().width,
      'tablet submit is narrower than the form',
    ).toBeLessThan(form.getBoundingClientRect().width - 10);
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { submit, section, fields } = expectSideBySideContact();

    const input = fields[0]!;
    expect(getComputedStyle(input).backgroundColor, 'contact inputs use the dark panel token').toBe(
      'rgb(28, 34, 35)',
    );
    expect(getComputedStyle(submit).backgroundColor, 'submit uses the dark accent token').toBe(
      'rgb(143, 192, 169)',
    );
    expect(getComputedStyle(submit).color, 'submit uses the dark accent ink token').toBe(
      'rgb(18, 32, 27)',
    );
    const social = section.querySelector<HTMLElement>('.contact-social');
    if (!social) {
      throw new Error('Contact social link is missing');
    }
    expect(
      getComputedStyle(social).backgroundColor,
      'contact social links use the dark panel token',
    ).toBe('rgb(28, 34, 35)');
  },
};
