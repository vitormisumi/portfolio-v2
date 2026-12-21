import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, socials } from '../content/site';
import * as stories from './Footer.stories';

const { English, Portuguese } = composeStories(stories);
const year = new Date().getFullYear();

test('Footer English renders brand, copyright, social links and back-to-top link', async () => {
  await renderStory(English);
  const t = content.en;

  const footer = screen.getByRole('contentinfo');
  expect(footer).toBeInTheDocument();
  expect(footer).toHaveTextContent('vitor.misumi_');
  expect(footer).toHaveTextContent(`© ${year} Vitor Misumi`);

  const socialLinks: Array<[string, string]> = [
    ['GitHub', socials.github],
    ['LinkedIn', socials.linkedin],
  ];
  for (const [name, href] of socialLinks) {
    const link = within(footer).getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  }

  expect(within(footer).getByRole('link', { name: t.footer.backToTop })).toHaveAttribute(
    'href',
    '#top',
  );
  expect(
    within(footer).queryByRole('link', { name: content.pt.footer.backToTop }),
  ).not.toBeInTheDocument();
});

test('Footer Portuguese renders localized back-to-top label', async () => {
  await renderStory(Portuguese);
  const t = content.pt;

  const footer = screen.getByRole('contentinfo');
  expect(footer).toBeInTheDocument();
  expect(footer).toHaveTextContent('vitor.misumi_');
  expect(footer).toHaveTextContent(`© ${year} Vitor Misumi`);

  for (const [name, href] of [
    ['GitHub', socials.github],
    ['LinkedIn', socials.linkedin],
  ] as Array<[string, string]>) {
    const link = within(footer).getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  }

  expect(within(footer).getByRole('link', { name: t.footer.backToTop })).toHaveAttribute(
    'href',
    '#top',
  );
  expect(
    within(footer).queryByRole('link', { name: content.en.footer.backToTop }),
  ).not.toBeInTheDocument();
});
