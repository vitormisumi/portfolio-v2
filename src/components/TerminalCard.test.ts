import { screen } from '@testing-library/dom';
import { expect, test } from 'vitest';
import { composeStories, renderStory } from '@storybook-astro/framework/testing';
import * as stories from './TerminalCard.stories';

const { English, Portuguese } = composeStories(stories);

test('TerminalCard English renders terminal output', async () => {
  await renderStory(English);

  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toBeInTheDocument();
  expect(terminal).toHaveTextContent('~/studio');
  expect(terminal).toHaveTextContent('$ whoami');
  expect(terminal).toHaveTextContent('vitor misumi — web developer');
  expect(terminal).toHaveTextContent('available for new projects');
  expect(terminal).not.toHaveTextContent('desenvolvedor web');
});

test('TerminalCard Portuguese renders terminal output', async () => {
  await renderStory(Portuguese);

  const terminal = screen.getByRole('complementary', { name: 'Terminal' });

  expect(terminal).toBeInTheDocument();
  expect(terminal).toHaveTextContent('~/studio');
  expect(terminal).toHaveTextContent('$ whoami');
  expect(terminal).toHaveTextContent('vitor misumi — desenvolvedor web');
  expect(terminal).toHaveTextContent('disponível para novos projetos');
  expect(terminal).not.toHaveTextContent('available for new projects');
});
