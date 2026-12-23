import type { ProjectImage, WorkProject } from '../content/directus';

const erpImages: ProjectImage[] = [
  { id: '9c05cdbc-06f6-4c62-aefd-e48b7ca47e1e', width: 4096, height: 2304 },
  { id: 'fe2c6ffa-5eb0-4b4a-8d9e-e55703868d2b', width: 4096, height: 2304 },
  { id: '57e254c6-0578-406b-bfe2-20a71f94426f', width: 4096, height: 2304 },
];

const mariaBonitaImages: ProjectImage[] = [
  { id: 'd80145ed-87a7-4755-a21a-05d7434cb41c', width: 4096, height: 2304 },
  { id: '35c0d0b5-587b-4c76-b465-55103a9a1adf', width: 4096, height: 2304 },
  { id: 'de64fa26-cfa8-42a6-817d-9871680e655e', width: 4096, height: 2304 },
];

const alexandreImages: ProjectImage[] = [
  { id: '12d5cff3-30df-4632-8680-360a0a8ec38f', width: 1081, height: 2400 },
  { id: '9d544690-1c0f-46f6-b57d-24e3e560707c', width: 1081, height: 2400 },
];

const flowClockImages: ProjectImage[] = [
  { id: '5413f93a-7ade-41ea-8a79-a6ed41b4b3b5', width: 2560, height: 1600 },
  { id: '75184b2d-37c7-4fe2-b431-46d3c8203799', width: 2560, height: 1600 },
  { id: '590d2d9c-ac73-4fdb-845a-323eb36577a8', width: 2560, height: 1600 },
];

const planenracImages: ProjectImage[] = [
  { id: 'db94f71e-764f-4362-b326-7b791b0c6c59', width: 2560, height: 1600 },
  { id: '39dffa28-461f-496b-9d76-c9b7a2271fb4', width: 2560, height: 1600 },
  { id: 'd6578068-ab4d-4b02-8035-2cb0aea89f0f', width: 2560, height: 1600 },
];

const dashboardImages: ProjectImage[] = [
  { id: '088840d7-8f80-4884-88b2-bc90710a40d9', width: 2560, height: 1600 },
  { id: '25f49e5e-bcdd-4b7c-aedd-0090d1a9fc87', width: 2560, height: 1600 },
];

export const heroWorkProjects: WorkProject[] = [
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
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Management system for the engineering company Climatizar Engenharia Térmica e Automação.',
    category: 'Web app · ERP',
    period: 'Feb — Jul 2026',
    year: '2026',
    images: erpImages,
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
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Online jewelry and semi-jewelry store aimed at the Italian public.',
    category: 'E-commerce',
    period: 'Oct 2024 — Apr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
    images: mariaBonitaImages,
    imagesFrame: 'desktop',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'App for the Alexandre Martins studio to register training sessions, health forms and physical tests of athletes.',
    category: 'Mobile app',
    period: 'Mar — Jul 2024',
    year: '2024',
    images: alexandreImages,
    imagesFrame: 'mobile',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Time management app using the Flowtime technique.',
    category: 'Web app',
    period: 'Jul 2023 — Feb 2024',
    year: '2024',
    images: flowClockImages,
    imagesFrame: 'desktop',
  },
  {
    id: 104,
    title: 'Static Notes',
    description: 'Field guide without screenshots.',
    category: '',
    period: '2022',
    year: '2022',
    images: [],
    imagesFrame: 'desktop',
  },
];

export const heroPtProjects: WorkProject[] = [
  {
    id: 101,
    title: 'Estúdio Aurora',
    description: 'Site de marca para um pequeno estúdio de design.',
    category: 'Website',
    period: 'Jan — Mar 2026',
    year: '2026',
    link: 'https://example.com/aurora',
    images: [],
    imagesFrame: 'desktop',
  },
  {
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Sistema de gestão para a empresa de engenharia Climatizar Engenharia Térmica e Automação.',
    category: 'Aplicativo web · ERP',
    period: 'Fev — Jul 2026',
    year: '2026',
    images: erpImages,
    imagesFrame: 'desktop',
  },
  {
    id: 103,
    title: 'Notas de Campo',
    description: 'Ferramenta interna para equipes de pesquisa em campo.',
    category: '',
    period: '2024',
    year: '2024',
    images: [],
    imagesFrame: 'desktop',
  },
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Loja de joias e semijoias online voltada para o público italiano.',
    category: 'E-commerce',
    period: 'Out 2024 — Abr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
    images: mariaBonitaImages,
    imagesFrame: 'desktop',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'Aplicativo do estúdio Alexandre Martins para cadastro de treinos, formulários de saúde e testes físicos dos atletas.',
    category: 'Aplicativo mobile',
    period: 'Mar — Jul 2024',
    year: '2024',
    images: alexandreImages,
    imagesFrame: 'mobile',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Aplicativo para gestão de tempo utilizando a técnica Flowtime.',
    category: 'Aplicativo web',
    period: 'Jul 2023 — Fev 2024',
    year: '2024',
    images: flowClockImages,
    imagesFrame: 'desktop',
  },
  {
    id: 104,
    title: 'Notas Estáticas',
    description: 'Guia de campo sem capturas de tela.',
    category: '',
    period: '2022',
    year: '2022',
    images: [],
    imagesFrame: 'desktop',
  },
];

export const heroNoImageProjects: WorkProject[] = heroWorkProjects.filter(
  (project) => project.images.length === 0,
);

export const heroEmptyCategoryProjects: WorkProject[] = [
  {
    id: 4,
    title: 'Planenrac Website',
    description: 'Website for Planenrac Engenharia Térmica.',
    category: '',
    period: 'May — Jul 2023',
    year: '2023',
    link: 'https://www.planenrac.com.br',
    images: planenracImages,
    imagesFrame: 'desktop',
  },
  {
    id: 6,
    title: 'Dashboard',
    description: 'Dashboard for the online course The Final Third in Football.',
    category: 'Data dashboard',
    period: 'Jul — Aug 2022',
    year: '2022',
    link: 'https://tercofinal.streamlit.app/',
    images: dashboardImages,
    imagesFrame: 'desktop',
  },
];

const erpProject = heroWorkProjects.find((project) => project.id === 9)!;
const mariaBonitaProject = heroWorkProjects.find((project) => project.id === 7)!;
const alexandreProject = heroWorkProjects.find((project) => project.id === 3)!;

export const heroMobileMainProjects: WorkProject[] = [
  alexandreProject,
  erpProject,
  mariaBonitaProject,
];

export const heroDesktopOnlyProjects: WorkProject[] = [erpProject];

export const heroMobileOnlyProjects: WorkProject[] = [...heroNoImageProjects, alexandreProject];

export const heroSingleImageProjects: WorkProject[] = [
  {
    ...erpProject,
    images: [erpImages[0]!],
  },
];

export const heroTwoImageProjects: WorkProject[] = [
  {
    ...erpProject,
    images: [erpImages[0]!],
  },
  {
    ...mariaBonitaProject,
    images: [mariaBonitaImages[0]!],
  },
];
