import type { Lang } from '../content/site';
import Ticker from './Ticker.astro';

const meta = {
  title: 'Components/Ticker',
  component: Ticker,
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
