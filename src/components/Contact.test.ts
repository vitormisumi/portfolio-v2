import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, socials, type Lang } from '../content/site';
import * as stories from './Contact.stories';

const { English, Portuguese } = composeStories(stories);

function assertContact(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];

  const section = screen.getByRole('region', { name: t.contact.title });
  expect(section).toHaveAttribute('id', 'contact');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.contact.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.contact.label)).toBeInTheDocument();
  expect(within(section).getByText(t.contact.intro)).toBeInTheDocument();
  expect(within(section).getByText(t.contact.note)).toBeInTheDocument();

  const form = section.querySelector('form.contact-form');
  expect(form).toBeInTheDocument();
  expect(form!.tagName).toBe('FORM');
  expect(form).toHaveAttribute('data-sending', t.contact.form.sending);
  expect(form).toHaveAttribute('data-success', t.contact.form.success);
  expect(form).toHaveAttribute('data-error', t.contact.form.error);
  expect(form).toHaveAttribute('name', `contact-${lang}`);
  expect(form).toHaveAttribute('method', 'POST');
  expect(form).toHaveAttribute('data-netlify', 'true');
  expect(form).toHaveAttribute('netlify-honeypot', 'bot-field');

  const formEl = form as HTMLElement;

  const formName = formEl.querySelector<HTMLInputElement>('input[name="form-name"]');
  expect(formName).toBeInTheDocument();
  expect(formName).toHaveAttribute('type', 'hidden');
  expect(formName).toHaveAttribute('value', `contact-${lang}`);

  const subject = formEl.querySelector<HTMLInputElement>('input[name="subject"]');
  expect(subject).toBeInTheDocument();
  expect(subject).toHaveAttribute('type', 'hidden');
  expect(subject).toHaveAttribute('value', 'New project inquiry — vitormisumi.com');

  const honeypot = formEl.querySelector<HTMLInputElement>('input[name="bot-field"]');
  expect(honeypot).toBeInTheDocument();
  expect(honeypot).toHaveAttribute('hidden');

  expect(formEl.querySelector('input[name="access_key"]')).not.toBeInTheDocument();
  expect(formEl.querySelector('input[name="botcheck"]')).not.toBeInTheDocument();

  const nameInput = within(formEl).getByLabelText(t.contact.form.name);
  expect(nameInput).toHaveAttribute('name', 'name');
  expect(nameInput).toHaveAttribute('type', 'text');
  expect(nameInput).toHaveAttribute('required');
  expect(nameInput).toHaveAttribute('placeholder', t.contact.form.namePlaceholder);
  expect(nameInput).toHaveAttribute('autocomplete', 'name');

  const emailInput = within(formEl).getByLabelText(t.contact.form.email);
  expect(emailInput).toHaveAttribute('name', 'email');
  expect(emailInput).toHaveAttribute('type', 'email');
  expect(emailInput).toHaveAttribute('required');
  expect(emailInput).toHaveAttribute('placeholder', t.contact.form.emailPlaceholder);
  expect(emailInput).toHaveAttribute('autocomplete', 'email');

  const messageInput = within(formEl).getByLabelText(t.contact.form.message);
  expect(messageInput.tagName).toBe('TEXTAREA');
  expect(messageInput).toHaveAttribute('name', 'message');
  expect(messageInput).toHaveAttribute('required');
  expect(messageInput).toHaveAttribute('placeholder', t.contact.form.messagePlaceholder);

  const formRow = formEl.querySelector('.form-row');
  expect(formRow).toBeInTheDocument();
  expect(formRow!.querySelectorAll('.form-field')).toHaveLength(2);
  expect(formRow).toContainElement(nameInput as HTMLElement);
  expect(formRow).toContainElement(emailInput as HTMLElement);
  expect(formRow).not.toContainElement(messageInput as HTMLElement);

  const submit = within(formEl).getByRole('button', { name: t.contact.form.submit });
  expect(submit).toHaveAttribute('type', 'submit');

  const actions = formEl.querySelector('.contact-actions');
  expect(actions, 'submit and status share the form actions region').toBeInTheDocument();
  expect(actions).toContainElement(submit as HTMLElement);
  const actionChildren = Array.from(actions!.children);
  expect(actionChildren.indexOf(submit)).toBeGreaterThanOrEqual(0);

  const socialsNav = within(section).getByRole('navigation', { name: t.contact.socialsLabel });
  const socialLinks: Array<[string, string]> = [
    ['GitHub', socials.github],
    ['LinkedIn', socials.linkedin],
  ];
  for (const [name, href] of socialLinks) {
    const link = within(socialsNav).getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  }

  const status = within(section).getByRole('status');
  expect(status).toHaveAttribute('role', 'status');
  expect(status).toHaveAttribute('aria-live', 'polite');
  expect(actions).toContainElement(status);
  expect(
    actionChildren.indexOf(status),
    'status follows the submit button in the actions',
  ).toBeGreaterThan(actionChildren.indexOf(submit));
  const aside = section.querySelector('.contact-aside');
  expect(aside).toBeInTheDocument();
  expect(aside).not.toContainElement(status);

  expect(screen.queryByRole('region', { name: other.contact.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.contact.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.contact.label)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.contact.note)).not.toBeInTheDocument();
  expect(
    within(formEl).queryByRole('button', { name: other.contact.form.submit }),
  ).not.toBeInTheDocument();
  expect(
    within(section).queryByRole('navigation', { name: other.contact.socialsLabel }),
  ).not.toBeInTheDocument();
}

test('Contact English renders form fields, social links and status region', async () => {
  await renderStory(English);
  assertContact('en', 'pt');
});

test('Contact Portuguese renders localized form fields, social links and status region', async () => {
  await renderStory(Portuguese);
  assertContact('pt', 'en');
});
