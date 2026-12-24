import type { Lang } from '../content/site';
import { content } from '../content/site';
import { expect, screen, spyOn, userEvent, waitFor, within } from 'storybook/test';
import Contact from './Contact.astro';
import {
  darkGlobals,
  desktopGlobals,
  expectDarkTheme,
  expectGridColumns,
  expectNoHorizontalOverflow,
  expectViewport,
  expectVisibleInViewport,
  mobileGlobals,
  settleLayout,
  tabletGlobals,
} from './story-helpers';

const scriptWaits = new WeakMap<HTMLScriptElement, Promise<void>>();
let scriptObserver: MutationObserver | undefined;

function matchesComponentScript(script: HTMLScriptElement): boolean {
  return script.type === 'module' && script.src.includes('Contact.astro');
}

function trackComponentScript(script: HTMLScriptElement): Promise<void> {
  const existing = scriptWaits.get(script);
  if (existing) {
    return existing;
  }
  const wait = new Promise<void>((resolve, reject) => {
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener(
      'error',
      () => reject(new Error('Contact component script failed to load')),
      { once: true },
    );
  });
  scriptWaits.set(script, wait);
  return wait;
}

function observeComponentScripts(): void {
  if (typeof MutationObserver === 'undefined') {
    return;
  }
  if (!scriptObserver) {
    scriptObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of Array.from(mutation.addedNodes)) {
          const scripts =
            node instanceof HTMLScriptElement
              ? [node]
              : node instanceof Element
                ? Array.from(node.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
                : [];
          for (const script of scripts) {
            if (matchesComponentScript(script)) {
              trackComponentScript(script);
            }
          }
        }
      }
    });
  }
  scriptObserver.observe(document.documentElement, { childList: true, subtree: true });
}

async function waitForComponentScripts(): Promise<void> {
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
  ).filter(matchesComponentScript);
  await Promise.all(scripts.map((script) => trackComponentScript(script)));
}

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
  beforeEach: () => {
    observeComponentScripts();
  },
  afterEach: async () => {
    await waitForComponentScripts();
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
  const { grid, form, aside, submit, fields } = expectContactContent();

  expectGridColumns(grid, 1);
  const formRect = form.getBoundingClientRect();
  const asideRect = aside.getBoundingClientRect();
  expect(asideRect.top, `${viewport} contact aside stacks below the form`).toBeGreaterThanOrEqual(
    formRect.bottom - 1,
  );
  expect(
    Math.abs(asideRect.left - formRect.left),
    'contact column shares the left edge',
  ).toBeLessThanOrEqual(1);

  expectNoHorizontalOverflow();
  return { form, submit, fields };
}

function expectSideBySideContact() {
  const { grid, form, aside, submit, section, fields } = expectContactContent();

  expectGridColumns(grid, 2);
  const formRect = form.getBoundingClientRect();
  const asideRect = aside.getBoundingClientRect();
  expect(asideRect.left, 'contact aside sits beside the form').toBeGreaterThanOrEqual(
    formRect.right - 1,
  );
  expect(
    Math.abs(asideRect.top - formRect.top),
    'contact cards share a top edge',
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(asideRect.bottom - formRect.bottom),
    'contact cards share a bottom edge',
  ).toBeLessThanOrEqual(2);

  const submitRect = submit.getBoundingClientRect();
  expect(
    ['flex-start', 'flow-start', 'start'],
    'desktop submit keeps its intrinsic start alignment',
  ).toContain(getComputedStyle(submit).alignSelf);
  expect(submitRect.width, 'desktop submit is narrower than the input').toBeLessThan(
    fields[0]!.getBoundingClientRect().width - 10,
  );
  expect(
    Math.abs(submitRect.left - fields[0]!.getBoundingClientRect().left),
    'desktop submit start-aligns with the fields',
  ).toBeLessThanOrEqual(2);

  const status = within(section).getByRole('status');
  const socials = section.querySelector<HTMLElement>('.contact-socials');
  if (!socials) {
    throw new Error('Contact is missing its social links row');
  }
  const statusRect = status.getBoundingClientRect();
  const socialsRect = socials.getBoundingClientRect();
  expect(statusRect.top, 'status sits below the submit button').toBeGreaterThanOrEqual(
    submitRect.bottom - 1,
  );
  expect(
    Math.abs(socialsRect.bottom - statusRect.bottom),
    'social links and status share a bottom line',
  ).toBeLessThanOrEqual(2);

  expectNoHorizontalOverflow();
  return { form, aside, submit, section, fields };
}

function contactFormParts() {
  const parts = contactParts();
  const { t, form, section } = parts;
  const name = within(form).getByLabelText(t.form.name) as HTMLInputElement;
  const email = within(form).getByLabelText(t.form.email) as HTMLInputElement;
  const message = within(form).getByLabelText(t.form.message) as HTMLTextAreaElement;
  const status = within(section).getByRole('status');
  return { ...parts, name, email, message, status };
}

function findStyleRule(selectorPart: string): CSSStyleRule {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && rule.selectorText.includes(selectorPart)) {
        return rule;
      }
    }
  }
  throw new Error(`No style rule found for ${selectorPart}`);
}

function expectVisibleFocus(element: HTMLElement) {
  const label = element.id || element.className;
  expect(element.matches(':focus-visible'), `${label} matches :focus-visible`).toBe(true);
  const style = getComputedStyle(element);
  expect(style.outlineStyle, `${label} outline style`).not.toBe('none');
  expect(parseFloat(style.outlineWidth), `${label} outline width`).toBeGreaterThan(0);
}

export const FormInvalid = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const { name, email, message, submit, status } = contactFormParts();
    const fetchSpy = spyOn(window, 'fetch').mockImplementation((() => {
      throw new Error('fetch must not be called for an invalid form');
    }) as typeof fetch);

    try {
      expect(name.value).toBe('');
      expect(email.value).toBe('');
      expect(message.value).toBe('');

      await userEvent.click(submit);

      expect(fetchSpy, 'invalid form never calls fetch').not.toHaveBeenCalled();
      expect(status.textContent, 'no status message while validation blocks submit').toBe('');
      expect(status).not.toHaveClass('is-error');
      expect(submit, 'submit button stays enabled after blocked submit').toBeEnabled();

      expect(name.validity.valueMissing, 'name is required').toBe(true);
      expect(email.validity.valueMissing, 'email is required').toBe(true);
      expect(message.validity.valueMissing, 'message is required').toBe(true);
      expect(name.matches(':invalid'), 'name field is invalid').toBe(true);
      expect(email.matches(':invalid'), 'email field is invalid').toBe(true);
      expect(message.matches(':invalid'), 'message field is invalid').toBe(true);
    } finally {
      fetchSpy.mockRestore();
    }
  },
};

export const FormSuccess = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const { t, name, email, message, submit, status } = contactFormParts();
    let resolveFetch!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    const fetchSpy = spyOn(window, 'fetch').mockReturnValue(pending);

    try {
      await userEvent.type(name, 'Ada Lovelace');
      await userEvent.type(email, 'ada@example.com');
      await userEvent.type(message, 'I need a website for my studio.');

      await userEvent.click(submit);

      await waitFor(() => {
        expect(status.textContent, 'sending status shown while request is pending').toBe(
          t.form.sending,
        );
      });
      expect(submit, 'submit disabled while request is pending').toBeDisabled();
      expect(fetchSpy, 'valid submit calls fetch once').toHaveBeenCalledTimes(1);

      const [url, init] = fetchSpy.mock.calls[0]!;
      expect(url, 'posts to the Netlify Forms handler on the site root').toBe('/');
      expect(init?.method, 'uses POST').toBe('POST');
      expect(new Headers(init?.headers).get('Content-Type'), 'sends a URL-encoded form body').toBe(
        'application/x-www-form-urlencoded',
      );
      const body = new URLSearchParams(String(init?.body));
      expect(body.get('form-name'), 'sends the Netlify form name').toBe('contact-en');
      expect(body.get('subject'), 'sends the hidden subject').toBe(
        'New project inquiry — vitormisumi.com',
      );
      expect(body.has('bot-field'), 'sends the honeypot field').toBe(true);
      expect(body.get('bot-field'), 'honeypot field is empty for a human submit').toBe('');
      expect(body.get('name'), 'sends the name field').toBe('Ada Lovelace');
      expect(body.get('email'), 'sends the email field').toBe('ada@example.com');
      expect(body.get('message'), 'sends the message field').toBe(
        'I need a website for my studio.',
      );

      resolveFetch(new Response('', { status: 200 }));

      await waitFor(() => {
        expect(status.textContent, 'success status shown after response').toBe(t.form.success);
      });
      expect(status).not.toHaveClass('is-error');
      expect(name.value, 'name field reset after success').toBe('');
      expect(email.value, 'email field reset after success').toBe('');
      expect(message.value, 'message field reset after success').toBe('');
      expect(submit, 'submit re-enabled after success').toBeEnabled();
    } finally {
      fetchSpy.mockRestore();
    }
  },
};

export const FormError = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const { t, name, email, message, submit, status } = contactFormParts();
    const fetchSpy = spyOn(window, 'fetch')
      .mockResolvedValueOnce(new Response('Error', { status: 500 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));

    try {
      await userEvent.type(name, 'Ada Lovelace');
      await userEvent.type(email, 'ada@example.com');
      await userEvent.type(message, 'I need a website for my studio.');

      await userEvent.click(submit);

      await waitFor(() => {
        expect(status.textContent, 'API failure shows error status').toBe(t.form.error);
      });
      expect(status, 'error status styled as error').toHaveClass('is-error');
      expect(name.value, 'form values kept after API failure').toBe('Ada Lovelace');
      expect(submit, 'submit re-enabled after API failure').toBeEnabled();
      expect(fetchSpy, 'API failure made one request').toHaveBeenCalledTimes(1);

      await userEvent.click(submit);

      await waitFor(() => {
        expect(fetchSpy, 'network failure still makes a request').toHaveBeenCalledTimes(2);
        expect(status.textContent, 'network rejection shows error status').toBe(t.form.error);
      });
      expect(status, 'error status keeps error styling after rejection').toHaveClass('is-error');
      expect(submit, 'submit re-enabled after network rejection').toBeEnabled();
    } finally {
      fetchSpy.mockRestore();
    }
  },
};

export const KeyboardFocus = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const { fields, submit } = contactParts();

    for (const field of fields) {
      await userEvent.tab();
      expect(document.activeElement, 'tab reaches the next form field').toBe(field);
      expectVisibleFocus(field);
    }

    await userEvent.tab();
    expect(document.activeElement, 'tab reaches the submit button').toBe(submit);
    expectVisibleFocus(submit);

    expect(fields.map((field) => field.id)).toEqual([
      'contact-name',
      'contact-email',
      'contact-message',
    ]);
  },
};

export const ContactFocusFromLinks = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await waitForComponentScripts();
    const { name } = contactFormParts();
    expect(name.id, 'contact name input uses the #contact-name id').toBe('contact-name');

    const initialUrl = location.href;
    const cleanUrl = new URL(initialUrl);
    cleanUrl.hash = '';
    const contactedUrl = new URL(initialUrl);
    contactedUrl.hash = '#contact';

    const probe = document.createElement('div');
    probe.dataset.contactFocusProbe = 'true';
    const navLink = document.createElement('a');
    navLink.className = 'nav-link';
    navLink.href = '#contact';
    navLink.textContent = 'Contact';
    const ctaLink = document.createElement('a');
    ctaLink.className = 'btn btn-primary hero-cta';
    ctaLink.href = '#contact';
    ctaLink.textContent = 'Start a project';
    probe.append(navLink, ctaLink);
    document.body.append(probe);

    // Prevent the synthetic anchor navigation at the window bubble phase, after the
    // document click handler under test has focused the contact input.
    const preventProbeNavigation = (event: Event) => {
      if (event.target instanceof Node && probe.contains(event.target)) {
        event.preventDefault();
      }
    };
    window.addEventListener('click', preventProbeNavigation);

    try {
      history.replaceState(null, '', cleanUrl.toString());
      expect(location.hash, 'story starts without a hash').toBe('');

      await userEvent.click(navLink);
      await waitFor(() => {
        expect(document.activeElement, 'nav link click focuses the name input').toBe(name);
      });

      history.replaceState(null, '', contactedUrl.toString());
      expect(location.hash, 'repeat click starts with the #contact hash').toBe('#contact');

      navLink.focus();
      expect(document.activeElement, 'focus moves off the input before the repeat click').toBe(
        navLink,
      );

      await userEvent.click(ctaLink);
      await waitFor(() => {
        expect(
          document.activeElement,
          'CTA link click focuses the name input when the hash is already #contact',
        ).toBe(name);
      });
    } finally {
      window.removeEventListener('click', preventProbeNavigation);
      probe.remove();
      history.replaceState(null, '', initialUrl);
    }
  },
};

export const SocialLinks = {
  args: { lang: 'en' as Lang },
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectNoHorizontalOverflow();

    const { t, section, socials } = contactParts();
    const nav = within(section).getByRole('navigation', { name: t.socialsLabel });
    const github = within(nav).getByRole('link', { name: 'GitHub' });
    const linkedin = within(nav).getByRole('link', { name: 'LinkedIn' });
    expect(socials, 'Contact renders two social links').toHaveLength(2);

    const row = section.querySelector<HTMLElement>('.contact-socials');
    if (!row) {
      throw new Error('Contact is missing its social links row');
    }
    const rowStyle = getComputedStyle(row);
    expect(rowStyle.display, 'social links row is flex').toBe('flex');
    expect(rowStyle.flexDirection, 'social links row flows horizontally').toBe('row');
    expect(rowStyle.flexWrap, 'social links row can wrap').toBe('wrap');
    expect(rowStyle.alignItems, 'social links row centers its items').toBe('center');

    const restStyle = getComputedStyle(github);
    expect(restStyle.backgroundColor, 'quiet social links have a transparent background').toBe(
      'rgba(0, 0, 0, 0)',
    );
    expect(restStyle.padding, 'quiet social links remove box padding').toBe('0px');
    for (const side of ['top', 'right', 'bottom', 'left']) {
      expect(
        restStyle.getPropertyValue(`border-${side}-width`),
        `quiet social links have no ${side} border width`,
      ).toBe('0px');
      expect(
        restStyle.getPropertyValue(`border-${side}-style`),
        `quiet social links have no ${side} border style`,
      ).toBe('none');
    }
    expect(restStyle.color, 'resting social links use the text token').toBe('rgb(31, 30, 24)');
    expect(restStyle.fontWeight, 'social links use regular weight').toBe('400');
    expect(restStyle.textDecorationLine, 'resting social links have no underline').toBe('none');
    for (const social of socials) {
      expect(
        social.getBoundingClientRect().height,
        'social links keep a 44px minimum tap target',
      ).toBeGreaterThanOrEqual(44);
    }

    const arrow = github.querySelector<HTMLElement>('.contact-social-arrow');
    if (!arrow) {
      throw new Error('Contact social link is missing its arrow');
    }
    const label = github.querySelector<HTMLElement>('.contact-social-label');
    if (!label) {
      throw new Error('Contact social link is missing its label');
    }
    expect(
      getComputedStyle(arrow).textDecorationLine,
      'social arrow has no underline at rest',
    ).toBe('none');
    expect(
      getComputedStyle(label).textDecorationLine,
      'resting social label has no underline',
    ).toBe('none');
    expect(getComputedStyle(arrow).color, 'social arrow uses the accent token').toBe(
      'rgb(31, 74, 58)',
    );
    expect(
      parseFloat(getComputedStyle(arrow).fontSize),
      'social arrow is slightly smaller than its label',
    ).toBeLessThan(parseFloat(restStyle.fontSize));

    const hoverRule = findStyleRule('.contact-social:hover,');
    expect(hoverRule.selectorText, 'hover shares its styling with focus-visible').toContain(
      '.contact-social:focus-visible',
    );
    expect(hoverRule.style.color, 'hover uses accent text').toBe('var(--accent)');
    expect(hoverRule.style.textDecorationLine, 'hover does not underline the whole link').not.toBe(
      'underline',
    );

    const hoverLabelRule = findStyleRule('.contact-social:hover .contact-social-label');
    expect(
      hoverLabelRule.selectorText,
      'hover label styling shares its rule with focus-visible',
    ).toContain('.contact-social:focus-visible .contact-social-label');
    expect(hoverLabelRule.style.textDecorationLine, 'hover underlines the label').toBe('underline');
    expect(hoverLabelRule.style.textDecorationColor, 'hover underline uses accent color').toBe(
      'var(--accent)',
    );
    expect(hoverLabelRule.style.textDecorationThickness, 'hover underline is 1px thick').toBe(
      '1px',
    );
    expect(
      hoverLabelRule.style.textUnderlineOffset,
      'hover underline is offset below the text',
    ).toBe('0.38em');

    let tabs = 0; // hover must be real pointer input; focus-visible proves the shared rule applies
    while (document.activeElement !== github && tabs < 12) {
      await userEvent.tab();
      tabs += 1;
    }
    expect(document.activeElement, 'tab reaches the GitHub link').toBe(github);
    expect(github.matches(':focus-visible'), 'keyboard-focused link matches :focus-visible').toBe(
      true,
    );
    await waitFor(() => {
      const focusStyle = getComputedStyle(github);
      expect(focusStyle.color, 'focused social link uses accent text').toBe('rgb(31, 74, 58)');
      expect(focusStyle.textDecorationLine, 'focused social link itself is not underlined').toBe(
        'none',
      );
      const labelStyle = getComputedStyle(label);
      expect(labelStyle.textDecorationLine, 'focused social label is underlined').toContain(
        'underline',
      );
      expect(labelStyle.textDecorationColor, 'focused social label underlines in accent').toBe(
        'rgb(31, 74, 58)',
      );
    });
    const focusStyle = getComputedStyle(github);
    const focusLabelStyle = getComputedStyle(label);
    expect(focusLabelStyle.textDecorationThickness, 'focused underline is 1px thick').toBe('1px');
    expect(
      parseFloat(focusLabelStyle.textUnderlineOffset),
      'focused underline is offset below the text',
    ).toBeGreaterThan(0);
    expect(focusStyle.outlineStyle, 'focused social link keeps the global focus outline').not.toBe(
      'none',
    );
    expect(
      parseFloat(focusStyle.outlineWidth),
      'focused social link keeps a visible focus outline width',
    ).toBeGreaterThan(0);
    expect(
      getComputedStyle(arrow).textDecorationLine,
      'social arrow has no underline while focused',
    ).toBe('none');

    await userEvent.tab();
    expect(document.activeElement, 'tab reaches the LinkedIn link').toBe(linkedin);
    const linkedinLabel = linkedin.querySelector<HTMLElement>('.contact-social-label');
    if (!linkedinLabel) {
      throw new Error('LinkedIn social link is missing its label');
    }
    const linkedinArrow = linkedin.querySelector<HTMLElement>('.contact-social-arrow');
    if (!linkedinArrow) {
      throw new Error('LinkedIn social link is missing its arrow');
    }
    await waitFor(() => {
      const linkedinStyle = getComputedStyle(linkedin);
      expect(linkedinStyle.color, 'focused LinkedIn link uses accent text').toBe('rgb(31, 74, 58)');
      const linkedinLabelStyle = getComputedStyle(linkedinLabel);
      expect(
        linkedinLabelStyle.textDecorationLine,
        'focused LinkedIn label is underlined',
      ).toContain('underline');
    });
    expect(
      getComputedStyle(linkedinArrow).textDecorationLine,
      'LinkedIn arrow has no underline while focused',
    ).toBe('none');
  },
};

export const Desktop = {
  args: { lang: 'en' as Lang },
  globals: desktopGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    const { form, aside } = expectSideBySideContact();

    for (const card of [form, aside]) {
      const style = getComputedStyle(card);
      expect(style.backgroundColor, 'contact card fills with the panel token').toBe(
        'rgb(251, 250, 245)',
      );
      expect(style.borderTopWidth, 'contact card has a hairline border').toBe('1px');
      expect(style.borderTopColor, 'contact card border uses the line token').toBe(
        'rgb(217, 213, 199)',
      );
      expect(style.borderTopLeftRadius, 'contact card uses the 2px radius').toBe('2px');
      expect(style.paddingTop, 'contact card uses 1.5rem padding').toBe('24px');
    }
  },
};

export const Mobile = {
  args: { lang: 'en' as Lang },
  globals: mobileGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('mobile');
    const { submit, fields } = expectStackedContact('mobile');

    expect(getComputedStyle(submit).alignSelf, 'mobile submit stretches to the form width').toBe(
      'stretch',
    );
    for (const field of fields) {
      expect(
        Math.abs(submit.getBoundingClientRect().width - field.getBoundingClientRect().width),
        'mobile submit spans the input width',
      ).toBeLessThanOrEqual(2);
    }
  },
};

export const Tablet = {
  args: { lang: 'en' as Lang },
  globals: tabletGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('tablet');
    const { submit, fields } = expectStackedContact('tablet');

    expect(
      ['flex-start', 'flow-start', 'start'],
      'tablet submit keeps its intrinsic start alignment',
    ).toContain(getComputedStyle(submit).alignSelf);
    expect(
      submit.getBoundingClientRect().width,
      'tablet submit is narrower than the input',
    ).toBeLessThan(fields[0]!.getBoundingClientRect().width - 10);
  },
};

export const Dark = {
  args: { lang: 'en' as Lang },
  globals: darkGlobals,
  play: async () => {
    await settleLayout();
    expectViewport('desktop');
    expectDarkTheme();
    const { submit, section, fields, form, aside } = expectSideBySideContact();

    const input = fields[0]!;
    expect(
      getComputedStyle(input).backgroundColor,
      'contact inputs use the dark background token',
    ).toBe('rgb(27, 25, 22)');
    expect(
      getComputedStyle(form).backgroundColor,
      'contact form card uses the dark panel token',
    ).toBe('rgb(35, 31, 27)');
    expect(
      getComputedStyle(aside).backgroundColor,
      'contact aside card uses the dark panel token',
    ).toBe('rgb(35, 31, 27)');
    expect(getComputedStyle(submit).backgroundColor, 'submit uses the dark accent token').toBe(
      'rgb(143, 192, 169)',
    );
    expect(getComputedStyle(submit).color, 'submit uses the dark accent ink token').toBe(
      'rgb(19, 32, 27)',
    );
    const social = section.querySelector<HTMLElement>('.contact-social');
    if (!social) {
      throw new Error('Contact social link is missing');
    }
    const socialStyle = getComputedStyle(social);
    expect(socialStyle.backgroundColor, 'contact social links are transparent in dark mode').toBe(
      'rgba(0, 0, 0, 0)',
    );
    expect(socialStyle.borderTopWidth, 'contact social links have no border in dark mode').toBe(
      '0px',
    );
    expect(socialStyle.color, 'contact social links use the dark text token').toBe(
      'rgb(236, 231, 220)',
    );
    const arrow = social.querySelector<HTMLElement>('.contact-social-arrow');
    if (!arrow) {
      throw new Error('Contact social arrow is missing');
    }
    expect(getComputedStyle(arrow).color, 'contact social arrows use the dark accent token').toBe(
      'rgb(143, 192, 169)',
    );
  },
};
