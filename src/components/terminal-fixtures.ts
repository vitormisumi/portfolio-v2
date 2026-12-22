import type { WorkProject } from '../content/directus';

export const terminalStoryProjects: WorkProject[] = [
  {
    id: 101,
    title: 'Studio Aurora',
    description: 'Brand site for a small design studio.',
    category: 'Website',
    period: 'Jan — Mar 2026',
    year: '2026',
    link: 'https://example.com/aurora',
    images: [],
    imagesFrame: 'desktop',
  },
  {
    id: 102,
    title: 'Clínica Norte',
    description: 'Booking and patient management app.',
    category: 'Web app',
    period: 'Feb — Jul 2025',
    year: '2025',
    link: 'https://example.com/clinica',
    images: [{ id: 'terminal-fixture-image-1', width: 1600, height: 1000 }],
    imagesFrame: 'desktop',
  },
  {
    id: 103,
    title: 'Field Notes',
    description: 'Internal tool for field research teams.',
    category: '',
    period: '2024',
    year: '2024',
    images: [],
    imagesFrame: 'desktop',
  },
];
