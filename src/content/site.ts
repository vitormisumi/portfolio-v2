import type { ThemePalette } from '../scripts/theme';

export type Lang = 'en' | 'pt';

export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  period: string;
  year: string;
  link?: string;
}

export interface Service {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    work: string;
    services: string;
    about: string;
    contact: string;
    skip: string;
    langLabel: string;
    navLabel: string;
  };
  theme: {
    label: string;
    panelLabel: string;
    modeLabel: string;
    modes: {
      light: string;
      dark: string;
      system: string;
    };
    schemeLabel: string;
    schemes: Record<ThemePalette, string>;
  };
  hero: {
    tag: string;
    name: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  terminal: {
    path: string;
    whoami: string;
    whoamiOut: string;
    catCmd: string;
    servicesJson: string;
    statusCmd: string;
    statusOut: string;
  };
  ticker: string[];
  work: {
    label: string;
    title: string;
    intro: string;
    range: string;
    gallery: {
      close: string;
      previous: string;
      next: string;
      visit: string;
      imageLabel: string;
      screenshotAlt: string;
      imagesLabel: string;
    };
  };
  services: {
    label: string;
    title: string;
    intro: string;
    items: Service[];
  };
  about: {
    label: string;
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  contact: {
    label: string;
    title: string;
    intro: string;
    note: string;
    form: {
      name: string;
      email: string;
      message: string;
      namePlaceholder: string;
      emailPlaceholder: string;
      messagePlaceholder: string;
      submit: string;
      sending: string;
      success: string;
      error: string;
    };
    socialsLabel: string;
  };
  footer: {
    rights: string;
    backToTop: string;
  };
  projects: Project[];
}

const ticker: string[] = [
  'ASTRO',
  'SVELTE',
  'TYPESCRIPT',
  'JAVASCRIPT',
  'TAILWIND CSS',
  'DIRECTUS',
  'SUPABASE',
  'POSTGRESQL',
  'PYTHON',
  'FIGMA',
];

const enProjects: Project[] = [
  {
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Management system for the engineering company Climatizar Engenharia Térmica e Automação.',
    category: 'Web app · ERP',
    period: 'Feb — Jul 2026',
    year: '2026',
  },
  {
    id: 8,
    title: 'Planenrac ERP',
    description: 'Internal management system covering projects, proposals, contacts and finances.',
    category: 'Web app · ERP',
    period: 'Nov 2024 — Aug 2025',
    year: '2025',
  },
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Online jewelry and semi-jewelry store aimed at the Italian public.',
    category: 'E-commerce',
    period: 'Oct 2024 — Apr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'App for the Alexandre Martins studio to register training sessions, health forms and physical tests of athletes.',
    category: 'Mobile app',
    period: 'Mar — Jul 2024',
    year: '2024',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Time management app using the Flowtime technique.',
    category: 'Web app',
    period: 'Jul 2023 — Feb 2024',
    year: '2024',
  },
  {
    id: 4,
    title: 'Planenrac Website',
    description: 'Website for Planenrac Engenharia Térmica.',
    category: 'Website',
    period: 'May — Jul 2023',
    year: '2023',
    link: 'https://www.planenrac.com.br',
  },
  {
    id: 6,
    title: 'Dashboard',
    description: 'Dashboard for the online course The Final Third in Football.',
    category: 'Data dashboard',
    period: 'Jul — Aug 2022',
    year: '2022',
    link: 'https://tercofinal.streamlit.app/',
  },
];

const ptProjects: Project[] = [
  {
    id: 9,
    title: 'ERP Climatizar',
    description:
      'Sistema de gestão para a empresa de engenharia Climatizar Engenharia Térmica e Automação.',
    category: 'Aplicativo web · ERP',
    period: 'Fev — Jul 2026',
    year: '2026',
  },
  {
    id: 8,
    title: 'ERP Planenrac',
    description:
      'Sistema de gestão interna com controle de projetos, propostas, contatos e financeiro.',
    category: 'Aplicativo web · ERP',
    period: 'Nov 2024 — Ago 2025',
    year: '2025',
  },
  {
    id: 7,
    title: 'E-Commerce Maria Bonita',
    description: 'Loja de joias e semijoias online voltada para o público italiano.',
    category: 'E-commerce',
    period: 'Out 2024 — Abr 2025',
    year: '2025',
    link: 'https://maria-bonita.it/',
  },
  {
    id: 3,
    title: 'Alexandre Martins',
    description:
      'Aplicativo do estúdio Alexandre Martins para cadastro de treinos, formulários de saúde e testes físicos dos atletas.',
    category: 'Aplicativo mobile',
    period: 'Mar — Jul 2024',
    year: '2024',
  },
  {
    id: 5,
    title: 'FlowClock',
    description: 'Aplicativo para gestão de tempo utilizando a técnica Flowtime.',
    category: 'Aplicativo web',
    period: 'Jul 2023 — Fev 2024',
    year: '2024',
  },
  {
    id: 4,
    title: 'Website Planenrac',
    description: 'Website da Planenrac Engenharia Térmica.',
    category: 'Website',
    period: 'Mai — Jul 2023',
    year: '2023',
    link: 'https://www.planenrac.com.br',
  },
  {
    id: 6,
    title: 'Dashboard',
    description: 'Dashboard do curso O Terço Final no Futebol.',
    category: 'Dashboard de dados',
    period: 'Jul — Ago 2022',
    year: '2022',
    link: 'https://tercofinal.streamlit.app/',
  },
];

export const content: Record<Lang, SiteContent> = {
  en: {
    meta: {
      title: 'Vitor Misumi — Web design & development for small businesses',
      description:
        'Freelance web developer building fast, reliable websites and web apps for small businesses. Based in Brazil, working in English and Portuguese.',
    },
    nav: {
      work: '/work',
      services: '/services',
      about: '/about',
      contact: '/contact',
      skip: 'Skip to content',
      langLabel: 'Language',
      navLabel: 'Main navigation',
    },
    theme: {
      label: 'Theme',
      panelLabel: 'Theme settings',
      modeLabel: 'Mode',
      modes: {
        light: 'Light',
        dark: 'Dark',
        system: 'System',
      },
      schemeLabel: 'Color scheme',
      schemes: {
        bone: 'Bone & Forest',
        grey: 'Graphite & Silver',
        blueprint: 'Blueprint',
        copper: 'Ink & Copper',
      },
    },
    hero: {
      tag: '/// WEB DESIGN & DEVELOPMENT',
      name: 'VITOR MISUMI',
      lead: 'I help small businesses turn ideas into fast, reliable websites and web apps — from first sketch to launch.',
      ctaPrimary: 'Start a project ↓',
      ctaSecondary: 'See recent work',
    },
    terminal: {
      path: '~/studio',
      whoami: 'whoami',
      whoamiOut: 'vitor misumi — web developer',
      catCmd: 'cat services.json',
      servicesJson:
        '{ "websites": "fast & easy to update", "web_apps": "built around your workflow", "cms": "Directus" }',
      statusCmd: 'status',
      statusOut: 'available for new projects',
    },
    ticker,
    work: {
      label: '/work',
      title: 'Selected work',
      intro: 'Recent websites, apps and internal systems built for small and medium businesses.',
      range: '2022 — 2026',
      gallery: {
        close: 'Close project slideshow',
        previous: 'Previous image',
        next: 'Next image',
        visit: 'Visit website',
        imageLabel: 'Image',
        screenshotAlt: 'Screenshot of',
        imagesLabel: 'Project images',
      },
    },
    services: {
      label: '/services',
      title: 'What I can build for your business',
      intro:
        'Straightforward help, from a simple website to a custom tool that runs your day-to-day.',
      items: [
        {
          id: 'S.01',
          title: 'Websites',
          summary:
            'Fast, easy-to-update sites that look sharp on every screen and turn visitors into customers.',
          items: ['Design & build', 'Content management (CMS)', 'SEO basics & analytics'],
        },
        {
          id: 'S.02',
          title: 'Web apps',
          summary:
            'Custom tools shaped around how your business actually works — dashboards, booking, internal systems.',
          items: [
            'Dashboards & reports',
            'Internal management systems',
            'Integrations (payments, cloud, etc.)',
          ],
        },
        {
          id: 'S.03',
          title: 'Care & evolution',
          summary:
            'Updates, new features, performance and accessibility improvements after launch.',
          items: ['Ongoing updates', 'Performance & accessibility', 'New pages & features'],
        },
      ],
    },
    about: {
      label: '/about',
      title: 'Modern stack, direct communication.',
      paragraphs: [
        "I'm Vitor Misumi, a freelance web developer based in Brazil. My path into tech is not the most common: after almost 15 years working in sports — including five and a half years as a performance analyst at Corinthians — I moved into programming at the end of 2022.",
        'What drew me in was the process of building something from scratch. Today I use that same care and discipline to build websites, web apps and internal systems for small businesses. I work in English and Portuguese, communicate directly, and keep every project practical and easy to maintain.',
      ],
      facts: [
        { label: 'Role', value: 'Freelance web developer' },
        { label: 'Location', value: 'Brazil — working remotely' },
        { label: 'Languages', value: 'English, Portuguese' },
        { label: 'Stack', value: 'Astro, Svelte, TypeScript, Directus' },
      ],
    },
    contact: {
      label: '/contact',
      title: "Let's build something.",
      intro: 'Tell me a little about your business and what you have in mind.',
      note: 'Prefer a direct message? Reach out on GitHub or LinkedIn.',
      form: {
        name: 'Name',
        email: 'Email',
        message: 'Message',
        namePlaceholder: 'Your name',
        emailPlaceholder: 'you@email.com',
        messagePlaceholder: 'What are you looking to build?',
        submit: 'Send message',
        sending: 'Sending…',
        success: "Message sent! I'll get back to you soon.",
        error: 'Something went wrong. Please try again or reach out on LinkedIn.',
      },
      socialsLabel: 'Social profiles',
    },
    footer: {
      rights: '© 2026 Vitor Misumi',
      backToTop: 'Back to top ↑',
    },
    projects: enProjects,
  },
  pt: {
    meta: {
      title: 'Vitor Misumi — Design e desenvolvimento web para pequenos negócios',
      description:
        'Desenvolvedor web freelancer criando websites e aplicativos web rápidos e confiáveis para pequenos negócios. Base no Brasil, atendimento em inglês e português.',
    },
    nav: {
      work: '/trabalhos',
      services: '/servicos',
      about: '/sobre',
      contact: '/contato',
      skip: 'Pular para o conteúdo',
      langLabel: 'Idioma',
      navLabel: 'Navegação principal',
    },
    theme: {
      label: 'Tema',
      panelLabel: 'Configurações de tema',
      modeLabel: 'Modo',
      modes: {
        light: 'Claro',
        dark: 'Escuro',
        system: 'Sistema',
      },
      schemeLabel: 'Esquema de cores',
      schemes: {
        bone: 'Marfim e Floresta',
        grey: 'Grafite e Prata',
        blueprint: 'Blueprint',
        copper: 'Tinta e Cobre',
      },
    },
    hero: {
      tag: '/// DESIGN E DESENVOLVIMENTO WEB',
      name: 'VITOR MISUMI',
      lead: 'Ajudo pequenos negócios a transformar ideias em websites e aplicativos web rápidos e confiáveis — do primeiro rascunho ao lançamento.',
      ctaPrimary: 'Iniciar um projeto ↓',
      ctaSecondary: 'Ver trabalhos recentes',
    },
    terminal: {
      path: '~/studio',
      whoami: 'whoami',
      whoamiOut: 'vitor misumi — desenvolvedor web',
      catCmd: 'cat services.json',
      servicesJson:
        '{ "websites": "rápidos e fáceis de atualizar", "web_apps": "feitos para o seu fluxo de trabalho", "cms": "Directus" }',
      statusCmd: 'status',
      statusOut: 'disponível para novos projetos',
    },
    ticker,
    work: {
      label: '/trabalhos',
      title: 'Trabalhos selecionados',
      intro: 'Websites, aplicativos e sistemas internos recentes para pequenos e médios negócios.',
      range: '2022 — 2026',
      gallery: {
        close: 'Fechar apresentação do projeto',
        previous: 'Imagem anterior',
        next: 'Próxima imagem',
        visit: 'Visitar site',
        imageLabel: 'Imagem',
        screenshotAlt: 'Captura de tela de',
        imagesLabel: 'Imagens do projeto',
      },
    },
    services: {
      label: '/servicos',
      title: 'O que posso construir para o seu negócio',
      intro:
        'Ajuda direta, de um site simples a uma ferramenta personalizada que roda o seu dia a dia.',
      items: [
        {
          id: 'S.01',
          title: 'Websites',
          summary:
            'Sites rápidos e fáceis de atualizar, bonitos em qualquer tela e que transformam visitantes em clientes.',
          items: ['Design e desenvolvimento', 'Gestão de conteúdo (CMS)', 'SEO básico e analytics'],
        },
        {
          id: 'S.02',
          title: 'Aplicativos web',
          summary:
            'Ferramentas sob medida para o jeito que o seu negócio funciona — dashboards, agendamentos, sistemas internos.',
          items: [
            'Dashboards e relatórios',
            'Sistemas internos de gestão',
            'Integrações (pagamentos, nuvem etc.)',
          ],
        },
        {
          id: 'S.03',
          title: 'Manutenção e evolução',
          summary:
            'Atualizações, novas funcionalidades e melhorias de desempenho e acessibilidade após o lançamento.',
          items: [
            'Atualizações contínuas',
            'Desempenho e acessibilidade',
            'Novas páginas e funcionalidades',
          ],
        },
      ],
    },
    about: {
      label: '/sobre',
      title: 'Tecnologia moderna, comunicação direta.',
      paragraphs: [
        'Sou Vitor Misumi, desenvolvedor web freelancer no Brasil. Meu caminho até a tecnologia não é dos mais comuns: depois de quase 15 anos trabalhando no esporte — incluindo cinco anos e meio como analista de desempenho no Corinthians — passei a me dedicar à programação no final de 2022.',
        'O que me atraiu foi o processo de construir algo do zero. Hoje uso esse mesmo cuidado e disciplina para desenvolver websites, aplicativos web e sistemas internos para pequenos negócios. Trabalho em inglês e português, com comunicação direta e projetos práticos e fáceis de manter.',
      ],
      facts: [
        { label: 'Atuação', value: 'Desenvolvedor web freelancer' },
        { label: 'Localização', value: 'Brasil — trabalho remoto' },
        { label: 'Idiomas', value: 'Inglês, português' },
        { label: 'Stack', value: 'Astro, Svelte, TypeScript, Directus' },
      ],
    },
    contact: {
      label: '/contato',
      title: 'Vamos construir algo?',
      intro: 'Conte um pouco sobre o seu negócio e o que você tem em mente.',
      note: 'Prefere uma mensagem direta? Fale comigo pelo GitHub ou LinkedIn.',
      form: {
        name: 'Nome',
        email: 'Email',
        message: 'Mensagem',
        namePlaceholder: 'Seu nome',
        emailPlaceholder: 'voce@email.com',
        messagePlaceholder: 'O que você quer construir?',
        submit: 'Enviar mensagem',
        sending: 'Enviando…',
        success: 'Mensagem enviada! Respondo em breve.',
        error: 'Algo deu errado. Tente novamente ou fale comigo pelo LinkedIn.',
      },
      socialsLabel: 'Redes profissionais',
    },
    footer: {
      rights: '© 2026 Vitor Misumi',
      backToTop: 'Voltar ao topo ↑',
    },
    projects: ptProjects,
  },
};

export const langs: Lang[] = ['en', 'pt'];

export const socials = {
  github: 'https://github.com/vitormisumi',
  linkedin: 'https://www.linkedin.com/in/vitormisumi',
};
