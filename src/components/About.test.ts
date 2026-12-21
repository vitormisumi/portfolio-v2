import { screen, within } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import { content, type Lang } from '../content/site';
import * as stories from './About.stories';

const { English, Portuguese } = composeStories(stories);

function assertAbout(lang: Lang, otherLang: Lang) {
  const t = content[lang];
  const other = content[otherLang];

  const section = screen.getByRole('region', { name: t.about.title });
  expect(section).toHaveAttribute('id', 'about');
  expect(
    within(section).getByRole('heading', { level: 2, name: t.about.title }),
  ).toBeInTheDocument();
  expect(within(section).getByText(t.about.label)).toBeInTheDocument();

  const paragraphs = Array.from(section.querySelectorAll('.about-paragraph'));
  expect(paragraphs).toHaveLength(t.about.paragraphs.length);
  expect(paragraphs.map((paragraph) => paragraph.textContent)).toEqual(t.about.paragraphs);

  const facts = section.querySelector('dl.about-facts');
  expect(facts).toBeInTheDocument();

  const terms = within(facts as HTMLElement).getAllByRole('term');
  const definitions = within(facts as HTMLElement).getAllByRole('definition');
  expect(terms).toHaveLength(t.about.facts.length);
  expect(definitions).toHaveLength(t.about.facts.length);

  t.about.facts.forEach((fact, i) => {
    expect(terms[i]!.tagName).toBe('DT');
    expect(terms[i]).toHaveTextContent(fact.label);
    expect(definitions[i]!.tagName).toBe('DD');
    expect(definitions[i]).toHaveTextContent(fact.value);
  });

  expect(screen.queryByRole('region', { name: other.about.title })).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.title)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.label)).not.toBeInTheDocument();
  expect(within(section).queryByText(other.about.paragraphs[0]!)).not.toBeInTheDocument();
}

test('About English renders heading, paragraphs and fact list', async () => {
  await renderStory(English);
  assertAbout('en', 'pt');
});

test('About Portuguese renders localized heading, paragraphs and fact list', async () => {
  await renderStory(Portuguese);
  assertAbout('pt', 'en');
});
