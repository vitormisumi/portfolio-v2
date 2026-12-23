import { describe, expect, test } from 'vitest';
import type { WorkProject } from '../content/directus';
import { content, socials, type Lang } from '../content/site';
import {
  completeTerminalCommand,
  executeTerminalCommand,
  serializeTerminalData,
  toTerminalProjects,
  type TerminalProject,
  type TerminalState,
} from './terminal';

function project(overrides: Partial<WorkProject> = {}): WorkProject {
  return {
    id: 1,
    title: 'Padaria Aurora',
    description: 'Site para uma padaria de bairro.',
    category: 'Website',
    period: 'Jan — Mar 2026',
    year: '2026',
    link: 'https://example.com/padaria',
    images: [{ id: 'img-1', width: 1200, height: 800 }],
    imagesFrame: 'desktop',
    ...overrides,
  };
}

const rawProjects: WorkProject[] = [
  project(),
  project({
    id: 2,
    title: 'Clínica Norte',
    description: 'Site para uma clínica.',
    category: '',
    period: 'Jan — Mar 2025',
    year: '2025',
    link: undefined,
    images: [],
  }),
  project({
    id: 3,
    title: 'Café São Paulo',
    description: 'Aplicativo para uma cafeteria.',
    category: 'Web app',
    period: 'Jan — Mar 2024',
    year: '2024',
    link: undefined,
    images: [],
  }),
];

const projects = toTerminalProjects(rawProjects);

function state(lang: Lang = 'en', overrides: Partial<TerminalState> = {}): TerminalState {
  return { lang, mode: 'system', palette: 'bone', projects, ...overrides };
}

describe('executeTerminalCommand basics', () => {
  test('empty or whitespace input returns no lines or effect', () => {
    expect(executeTerminalCommand('', state())).toEqual({ lines: [] });
    expect(executeTerminalCommand('   \t\n ', state())).toEqual({ lines: [] });
  });

  test('whoami is trimmed, case-insensitive, and localized', () => {
    expect(executeTerminalCommand('  WHOAMI  ', state('en'))).toEqual({
      lines: [{ kind: 'output', text: content.en.terminal.whoamiOut }],
    });
    expect(executeTerminalCommand('whoami', state('pt'))).toEqual({
      lines: [{ kind: 'output', text: content.pt.terminal.whoamiOut }],
    });
  });

  test('cat services.json prints JSON and other args produce a localized error', () => {
    expect(executeTerminalCommand('cat services.json', state('en'))).toEqual({
      lines: [{ kind: 'output', text: content.en.terminal.servicesJson }],
    });
    expect(executeTerminalCommand('CAT services.json', state('pt'))).toEqual({
      lines: [{ kind: 'output', text: content.pt.terminal.servicesJson }],
    });

    expect(executeTerminalCommand('cat', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'usage: cat services.json' }],
    });
    expect(executeTerminalCommand('cat nope', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'cat: file not found: nope' }],
    });
    expect(executeTerminalCommand('cat', state('pt'))).toEqual({
      lines: [{ kind: 'error', text: 'uso: cat services.json' }],
    });
    expect(executeTerminalCommand('cat nope', state('pt'))).toEqual({
      lines: [{ kind: 'error', text: 'cat: arquivo não encontrado: nope' }],
    });
  });

  test('status prints an ok line with localized status, theme, and language', () => {
    expect(executeTerminalCommand('status', state('en'))).toEqual({
      lines: [
        {
          kind: 'ok',
          text: 'available for new projects · Mode: System · Color scheme: Bone & Forest · Language: English',
        },
      ],
    });
    expect(executeTerminalCommand('STATUS', state('pt'))).toEqual({
      lines: [
        {
          kind: 'ok',
          text: 'disponível para novos projetos · Modo: Sistema · Esquema de cores: Marfim e Floresta · Idioma: Português',
        },
      ],
    });
    expect(
      executeTerminalCommand('status', state('en', { mode: 'dark', palette: 'blueprint' })),
    ).toEqual({
      lines: [
        {
          kind: 'ok',
          text: 'available for new projects · Mode: Dark · Color scheme: Blueprint · Language: English',
        },
      ],
    });
  });

  test('unknown commands produce a localized error and help hint without throwing', () => {
    expect(executeTerminalCommand('frobnicate', state('en'))).toEqual({
      lines: [
        { kind: 'error', text: 'unknown command: frobnicate' },
        { kind: 'hint', text: content.en.terminal.helpHint },
      ],
    });
    expect(executeTerminalCommand('  NOPE  ', state('pt'))).toEqual({
      lines: [
        { kind: 'error', text: 'comando desconhecido: nope' },
        { kind: 'hint', text: content.pt.terminal.helpHint },
      ],
    });
    expect(() => executeTerminalCommand('open "<script>', state())).not.toThrow();
  });
});

describe('help', () => {
  test('lists every canonical command with usage and description', () => {
    const result = executeTerminalCommand('help', state('en'));
    const commands = content.en.terminal.commands;
    const entries = Object.values(commands);
    const width = Math.max(...entries.map((entry) => entry.usage.length));

    expect(result.effect).toBeUndefined();
    expect(result.lines).toHaveLength(entries.length);
    for (const line of result.lines) {
      expect(line.kind).toBe('help');
      const matched = entries.some(
        (entry) => line.text === entry.usage.padEnd(width) && line.detail === entry.description,
      );
      expect(matched, `unmatched help line: ${line.text}`).toBe(true);
    }
  });

  test('pads usages to the longest usage so descriptions align in every locale', () => {
    for (const lang of ['en', 'pt'] as const) {
      const commands = content[lang].terminal.commands;
      const entries = Object.entries(commands);
      const width = Math.max(...entries.map(([, entry]) => entry.usage.length));
      const result = executeTerminalCommand('help', state(lang));

      expect(result.effect).toBeUndefined();
      expect(result.lines).toHaveLength(entries.length);
      expect(result.lines.map((line) => line.kind)).toEqual(entries.map(() => 'help'));

      for (const [command, entry] of entries) {
        expect(result.lines, `${lang} help includes ${command}`).toContainEqual({
          kind: 'help',
          text: entry.usage.padEnd(width),
          detail: entry.description,
        });
      }

      const rendered = result.lines.map((line) => `${line.text} — ${line.detail}`);
      expect(new Set(rendered.map((text) => text.indexOf(' — ')))).toEqual(new Set([width]));
      expect(
        new Set(rendered.map((text) => text.indexOf(' — ') + ' — '.length)),
        `${lang} descriptions start at the same column`,
      ).toEqual(new Set([width + ' — '.length]));
      expect(new Set(result.lines.map((line) => line.detail))).toEqual(
        new Set(entries.map(([, entry]) => entry.description)),
      );
      for (const line of result.lines) {
        expect(line.text).toHaveLength(width);
        expect(line.detail).toBeTypeOf('string');
      }
    }
  });

  test('single-command help keeps the usage unpadded', () => {
    for (const lang of ['en', 'pt'] as const) {
      const commands = content[lang].terminal.commands;
      const width = Math.max(...Object.values(commands).map((entry) => entry.usage.length));
      const entry = commands.ls;
      expect(entry.usage.length).toBeLessThan(width);
      const result = executeTerminalCommand('help ls', state(lang));
      expect(result).toEqual({
        lines: [{ kind: 'help', text: entry.usage, detail: entry.description }],
      });
      expect(result.lines[0]?.text).toBe(entry.usage);
      expect(result.lines[0]?.text.length).toBeLessThan(width);
    }
  });

  test('? is an alias for help', () => {
    expect(executeTerminalCommand('?', state('en'))).toEqual(
      executeTerminalCommand('help', state('en')),
    );
  });

  test('shows details for a single command, case-insensitively', () => {
    const usage = content.en.terminal.commands.open.usage;
    const description = content.en.terminal.commands.open.description;

    expect(executeTerminalCommand('help open', state('en'))).toEqual({
      lines: [{ kind: 'help', text: usage, detail: description }],
    });
    expect(executeTerminalCommand('HELP OPEN', state('en'))).toEqual({
      lines: [{ kind: 'help', text: usage, detail: description }],
    });
  });

  test('shows localized details in Portuguese and errors for unknown targets', () => {
    const usage = content.pt.terminal.commands.work.usage;
    const description = content.pt.terminal.commands.work.description;

    expect(executeTerminalCommand('help work', state('pt'))).toEqual({
      lines: [{ kind: 'help', text: usage, detail: description }],
    });
    expect(executeTerminalCommand('help nope', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'help: unknown command: nope' }],
    });
    expect(executeTerminalCommand('help nope', state('pt'))).toEqual({
      lines: [{ kind: 'error', text: 'help: comando desconhecido: nope' }],
    });
  });

  test('non-help commands stay unchanged and carry no detail', () => {
    const result = executeTerminalCommand('whoami', state('en'));
    expect(result).toEqual({
      lines: [{ kind: 'output', text: content.en.terminal.whoamiOut }],
    });
    expect(Object.hasOwn(result.lines[0]!, 'detail')).toBe(false);
  });
});

describe('ls', () => {
  test('lists sections and projects in English and Portuguese', () => {
    expect(executeTerminalCommand('ls', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: 'sections: work services about contact' },
        { kind: 'output', text: 'projects:' },
        { kind: 'output', text: '01  Padaria Aurora' },
        { kind: 'output', text: '02  Clínica Norte' },
        { kind: 'output', text: '03  Café São Paulo' },
      ],
    });
    expect(executeTerminalCommand('LS', state('pt'))).toEqual({
      lines: [
        { kind: 'output', text: 'seções: work services about contact' },
        { kind: 'output', text: 'projetos:' },
        { kind: 'output', text: '01  Padaria Aurora' },
        { kind: 'output', text: '02  Clínica Norte' },
        { kind: 'output', text: '03  Café São Paulo' },
      ],
    });
  });

  test('prints a localized no-projects line when empty', () => {
    expect(executeTerminalCommand('ls', state('en', { projects: [] }))).toEqual({
      lines: [
        { kind: 'output', text: 'sections: work services about contact' },
        { kind: 'output', text: 'projects:' },
        { kind: 'output', text: 'no projects yet' },
      ],
    });
    expect(executeTerminalCommand('ls', state('pt', { projects: [] }))).toEqual({
      lines: [
        { kind: 'output', text: 'seções: work services about contact' },
        { kind: 'output', text: 'projetos:' },
        { kind: 'output', text: 'nenhum projeto ainda' },
      ],
    });
  });
});

describe('open', () => {
  test.each(['work', 'services', 'about', 'contact'] as const)(
    'opens section %s with a scroll effect',
    (section) => {
      expect(executeTerminalCommand(`open ${section}`, state('en'))).toEqual({
        lines: [{ kind: 'ok', text: `opening ${section}…` }],
        effect: { type: 'scroll-section', section },
      });
    },
  );

  test('sections are case-insensitive and localized', () => {
    expect(executeTerminalCommand('OPEN ABOUT', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening about…' }],
      effect: { type: 'scroll-section', section: 'about' },
    });
    expect(executeTerminalCommand('open work', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'abrindo work…' }],
      effect: { type: 'scroll-section', section: 'work' },
    });
  });

  test('opens social profiles with open-url effects', () => {
    expect(executeTerminalCommand('open github', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening GitHub…' }],
      effect: { type: 'open-url', url: socials.github },
    });
    expect(executeTerminalCommand('open linkedin', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening LinkedIn…' }],
      effect: { type: 'open-url', url: socials.linkedin },
    });
    expect(executeTerminalCommand('OPEN GITHUB', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'abrindo GitHub…' }],
      effect: { type: 'open-url', url: socials.github },
    });
  });

  test('opens projects by 1-based number, padded or not', () => {
    for (const target of ['1', '01']) {
      expect(executeTerminalCommand(`open ${target}`, state('en'))).toEqual({
        lines: [{ kind: 'ok', text: 'opening project: Padaria Aurora' }],
        effect: { type: 'open-project', id: 1 },
      });
    }
    expect(executeTerminalCommand('open 3', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening project: Café São Paulo' }],
      effect: { type: 'open-project', id: 3 },
    });
    expect(executeTerminalCommand('open 03', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'abrindo projeto: Café São Paulo' }],
      effect: { type: 'open-project', id: 3 },
    });
  });

  test('opens projects by accent-insensitive lowercase kebab-case slug', () => {
    expect(executeTerminalCommand('open padaria-aurora', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening project: Padaria Aurora' }],
      effect: { type: 'open-project', id: 1 },
    });
    expect(executeTerminalCommand('open clinica-norte', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening project: Clínica Norte' }],
      effect: { type: 'open-project', id: 2 },
    });
    expect(executeTerminalCommand('open CAFE-SAO-PAULO', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'opening project: Café São Paulo' }],
      effect: { type: 'open-project', id: 3 },
    });
    expect(executeTerminalCommand('open clínica norte', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'abrindo projeto: Clínica Norte' }],
      effect: { type: 'open-project', id: 2 },
    });
  });

  test('reports ambiguous slugs as localized errors', () => {
    const ambiguous = toTerminalProjects([
      project({ id: 7, title: 'Café' }),
      project({ id: 8, title: 'Cafe' }),
    ]);

    expect(executeTerminalCommand('open cafe', state('en', { projects: ambiguous }))).toEqual({
      lines: [{ kind: 'error', text: 'open: ambiguous project: cafe (Café, Cafe)' }],
    });
    expect(executeTerminalCommand('open cafe', state('pt', { projects: ambiguous }))).toEqual({
      lines: [{ kind: 'error', text: 'open: projeto ambíguo: cafe (Café, Cafe)' }],
    });
  });

  test('reports unknown or missing targets with a localized error and hint', () => {
    expect(executeTerminalCommand('open nope', state('en'))).toEqual({
      lines: [
        { kind: 'error', text: 'open: unknown target: nope' },
        { kind: 'hint', text: 'try: open work, open github, or open <project>' },
      ],
    });
    expect(executeTerminalCommand('open', state('en'))).toEqual({
      lines: [
        { kind: 'error', text: 'usage: open <section|social|project>' },
        { kind: 'hint', text: 'try: open work, open github, or open <project>' },
      ],
    });
    expect(executeTerminalCommand('open 9', state('en'))).toEqual({
      lines: [
        { kind: 'error', text: 'open: unknown target: 9' },
        { kind: 'hint', text: 'try: open work, open github, or open <project>' },
      ],
    });
    expect(executeTerminalCommand('open nope', state('pt'))).toEqual({
      lines: [
        { kind: 'error', text: 'open: destino desconhecido: nope' },
        { kind: 'hint', text: 'tente: open work, open github ou open <projeto>' },
      ],
    });
    expect(executeTerminalCommand('open', state('pt'))).toEqual({
      lines: [
        { kind: 'error', text: 'uso: open <seção|rede|projeto>' },
        { kind: 'hint', text: 'tente: open work, open github ou open <projeto>' },
      ],
    });
  });
});

describe('work', () => {
  test('lists projects with index, category when present, and year', () => {
    expect(executeTerminalCommand('work', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: content.en.work.title },
        { kind: 'output', text: '01  Padaria Aurora  Website  2026' },
        { kind: 'output', text: '02  Clínica Norte  2025' },
        { kind: 'output', text: '03  Café São Paulo  Web app  2024' },
      ],
    });
    expect(executeTerminalCommand('WORK', state('pt'))).toEqual({
      lines: [
        { kind: 'output', text: content.pt.work.title },
        { kind: 'output', text: '01  Padaria Aurora  Website  2026' },
        { kind: 'output', text: '02  Clínica Norte  2025' },
        { kind: 'output', text: '03  Café São Paulo  Web app  2024' },
      ],
    });
  });

  test('prints the title and localized no-projects line when empty', () => {
    expect(executeTerminalCommand('work', state('en', { projects: [] }))).toEqual({
      lines: [
        { kind: 'output', text: content.en.work.title },
        { kind: 'output', text: 'no projects yet' },
      ],
    });
    expect(executeTerminalCommand('work', state('pt', { projects: [] }))).toEqual({
      lines: [
        { kind: 'output', text: content.pt.work.title },
        { kind: 'output', text: 'nenhum projeto ainda' },
      ],
    });
  });
});

describe('services', () => {
  test('lists all services with id, title, and summary', () => {
    const services = content.en.services.items;
    const expected = [
      { kind: 'output', text: content.en.services.title },
      ...services.flatMap((service) => [
        { kind: 'output', text: `${service.id}  ${service.title}` },
        { kind: 'output', text: service.summary },
      ]),
    ];

    expect(executeTerminalCommand('services', state('en'))).toEqual({ lines: expected });

    const ptResult = executeTerminalCommand('SERVICES', state('pt'));
    expect(ptResult.lines[0]).toEqual({ kind: 'output', text: content.pt.services.title });
    expect(ptResult.lines).toHaveLength(expected.length);
  });

  test('prints service details by id, number, or slug', () => {
    const service = content.en.services.items[0];
    const expected = {
      lines: [
        { kind: 'output', text: `${service.id}  ${service.title}` },
        { kind: 'output', text: service.summary },
        ...service.items.map((item) => ({ kind: 'output' as const, text: `+ ${item}` })),
      ],
    };

    expect(executeTerminalCommand('services s.01', state('en'))).toEqual(expected);
    expect(executeTerminalCommand('services S.01', state('en'))).toEqual(expected);
    expect(executeTerminalCommand('services 1', state('en'))).toEqual(expected);
    expect(executeTerminalCommand('services 01', state('en'))).toEqual(expected);
    expect(executeTerminalCommand('services websites', state('en'))).toEqual(expected);

    const third = content.en.services.items[2];
    expect(executeTerminalCommand('services care-evolution', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: `${third.id}  ${third.title}` },
        { kind: 'output', text: third.summary },
        ...third.items.map((item) => ({ kind: 'output' as const, text: `+ ${item}` })),
      ],
    });
    expect(executeTerminalCommand('services 2', state('pt')).lines[0]).toEqual({
      kind: 'output',
      text: `${content.pt.services.items[1].id}  ${content.pt.services.items[1].title}`,
    });
  });

  test('reports unknown services with a localized error', () => {
    expect(executeTerminalCommand('services 9', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'service not found: 9' }],
    });
    expect(executeTerminalCommand('services nope', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'service not found: nope' }],
    });
    expect(executeTerminalCommand('services nope', state('pt'))).toEqual({
      lines: [{ kind: 'error', text: 'serviço não encontrado: nope' }],
    });
  });
});

describe('stack', () => {
  test('lists stack categories in English and Portuguese', () => {
    expect(executeTerminalCommand('stack', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: 'frameworks: Astro, Svelte' },
        { kind: 'output', text: 'languages: TypeScript, JavaScript, Python' },
        { kind: 'output', text: 'styling: Tailwind CSS' },
        { kind: 'output', text: 'cms: Directus' },
        { kind: 'output', text: 'baas: Supabase' },
        { kind: 'output', text: 'database: PostgreSQL' },
        { kind: 'output', text: 'deployment: Netlify' },
        { kind: 'output', text: 'design: Figma' },
      ],
    });
    expect(executeTerminalCommand('stack', state('pt'))).toEqual({
      lines: [
        { kind: 'output', text: 'frameworks: Astro, Svelte' },
        { kind: 'output', text: 'linguagens: TypeScript, JavaScript, Python' },
        { kind: 'output', text: 'estilização: Tailwind CSS' },
        { kind: 'output', text: 'cms: Directus' },
        { kind: 'output', text: 'baas: Supabase' },
        { kind: 'output', text: 'banco de dados: PostgreSQL' },
        { kind: 'output', text: 'deploy: Netlify' },
        { kind: 'output', text: 'design: Figma' },
      ],
    });
  });

  test('is case-insensitive', () => {
    expect(executeTerminalCommand('STACK', state('en'))).toEqual(
      executeTerminalCommand('stack', state('en')),
    );
  });

  test('ignores extra arguments and has no effect', () => {
    const result = executeTerminalCommand('stack extra', state('en'));
    expect(result).toEqual({ lines: executeTerminalCommand('stack', state('en')).lines });
    expect(result.effect).toBeUndefined();
  });

  test('help stack shows usage and description', () => {
    expect(executeTerminalCommand('help stack', state('en'))).toEqual({
      lines: [
        {
          kind: 'help',
          text: 'stack',
          detail: 'list the tools and technologies I use, by category',
        },
      ],
    });
    expect(executeTerminalCommand('help stack', state('pt'))).toEqual({
      lines: [
        {
          kind: 'help',
          text: 'stack',
          detail: 'lista as ferramentas e tecnologias que uso, por categoria',
        },
      ],
    });
  });
});

describe('about and contact', () => {
  test('about prints the title and each fact', () => {
    const expected = {
      lines: [
        { kind: 'output', text: content.en.about.title },
        ...content.en.about.facts.map((fact) => ({
          kind: 'output' as const,
          text: `${fact.label}: ${fact.value}`,
        })),
      ],
    };
    expect(executeTerminalCommand('about', state('en'))).toEqual(expected);

    const ptResult = executeTerminalCommand('about', state('pt'));
    expect(ptResult.lines[0]).toEqual({ kind: 'output', text: content.pt.about.title });
    expect(ptResult.lines).toHaveLength(content.pt.about.facts.length + 1);
    expect(ptResult.lines[1]).toEqual({
      kind: 'output',
      text: `${content.pt.about.facts[0].label}: ${content.pt.about.facts[0].value}`,
    });
  });

  test('contact prints the note and social links', () => {
    expect(executeTerminalCommand('contact', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: content.en.contact.note },
        { kind: 'output', text: `GitHub: ${socials.github}` },
        { kind: 'output', text: `LinkedIn: ${socials.linkedin}` },
      ],
    });
    expect(executeTerminalCommand('CONTACT', state('pt'))).toEqual({
      lines: [
        { kind: 'output', text: content.pt.contact.note },
        { kind: 'output', text: `GitHub: ${socials.github}` },
        { kind: 'output', text: `LinkedIn: ${socials.linkedin}` },
      ],
    });
  });
});

describe('theme', () => {
  test('with no argument prints current localized mode/palette and usage', () => {
    expect(executeTerminalCommand('theme', state('en'))).toEqual({
      lines: [
        { kind: 'output', text: 'mode: System · palette: Bone & Forest' },
        { kind: 'output', text: 'usage: theme [mode|palette]' },
      ],
    });
    expect(
      executeTerminalCommand('theme', state('pt', { mode: 'dark', palette: 'copper' })),
    ).toEqual({
      lines: [
        { kind: 'output', text: 'modo: Escuro · paleta: Tinta e Cobre' },
        { kind: 'output', text: 'uso: theme [modo|paleta]' },
      ],
    });
  });

  test('sets theme modes with localized confirmation and effect', () => {
    expect(executeTerminalCommand('theme dark', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'theme mode set to Dark' }],
      effect: { type: 'set-theme-mode', mode: 'dark' },
    });
    expect(executeTerminalCommand('THEME LIGHT', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'theme mode set to Light' }],
      effect: { type: 'set-theme-mode', mode: 'light' },
    });
    expect(executeTerminalCommand('theme dark', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'modo do tema definido como Escuro' }],
      effect: { type: 'set-theme-mode', mode: 'dark' },
    });
  });

  test('sets palettes with localized confirmation and effect', () => {
    expect(executeTerminalCommand('theme blueprint', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'color scheme set to Blueprint' }],
      effect: { type: 'set-palette', palette: 'blueprint' },
    });
    expect(executeTerminalCommand('theme copper', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'color scheme set to Ink & Copper' }],
      effect: { type: 'set-palette', palette: 'copper' },
    });
    expect(executeTerminalCommand('theme blueprint', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'esquema de cores definido como Blueprint' }],
      effect: { type: 'set-palette', palette: 'blueprint' },
    });
  });

  test('invalid values produce a localized error listing valid options', () => {
    expect(executeTerminalCommand('theme neon', state('en'))).toEqual({
      lines: [
        {
          kind: 'error',
          text: 'unknown theme value: neon. valid: light, dark, system, bone, grey, blueprint, copper',
        },
      ],
    });
    expect(executeTerminalCommand('theme neon', state('pt'))).toEqual({
      lines: [
        {
          kind: 'error',
          text: 'valor de tema desconhecido: neon. válidos: light, dark, system, bone, grey, blueprint, copper',
        },
      ],
    });
  });
});

describe('lang', () => {
  test('with no argument prints the current language', () => {
    expect(executeTerminalCommand('lang', state('en'))).toEqual({
      lines: [{ kind: 'output', text: 'language: English' }],
    });
    expect(executeTerminalCommand('lang', state('pt'))).toEqual({
      lines: [{ kind: 'output', text: 'idioma: Português' }],
    });
  });

  test('same language reports already using with no effect', () => {
    expect(executeTerminalCommand('lang en', state('en'))).toEqual({
      lines: [{ kind: 'output', text: 'already using English' }],
    });
    expect(executeTerminalCommand('lang pt', state('pt'))).toEqual({
      lines: [{ kind: 'output', text: 'já está usando Português' }],
    });
  });

  test('switching language emits a localized message and effect', () => {
    expect(executeTerminalCommand('lang pt', state('en'))).toEqual({
      lines: [{ kind: 'ok', text: 'switching language to Portuguese' }],
      effect: { type: 'switch-language', lang: 'pt' },
    });
    expect(executeTerminalCommand('LANG EN', state('pt'))).toEqual({
      lines: [{ kind: 'ok', text: 'trocando idioma para Inglês' }],
      effect: { type: 'switch-language', lang: 'en' },
    });
  });

  test('invalid language produces a localized error', () => {
    expect(executeTerminalCommand('lang fr', state('en'))).toEqual({
      lines: [{ kind: 'error', text: 'unknown language: fr. valid: en, pt' }],
    });
    expect(executeTerminalCommand('lang fr', state('pt'))).toEqual({
      lines: [{ kind: 'error', text: 'idioma desconhecido: fr. válidos: en, pt' }],
    });
  });
});

describe('clear', () => {
  test('returns a clear effect and a localized help hint', () => {
    expect(executeTerminalCommand('clear', state('en'))).toEqual({
      lines: [{ kind: 'hint', text: content.en.terminal.helpHint }],
      effect: { type: 'clear' },
    });
    expect(executeTerminalCommand('CLEAR', state('pt'))).toEqual({
      lines: [{ kind: 'hint', text: content.pt.terminal.helpHint }],
      effect: { type: 'clear' },
    });
  });
});

describe('toTerminalProjects', () => {
  test('maps project fields and derives hasGallery from images', () => {
    expect(toTerminalProjects(rawProjects)).toEqual([
      {
        id: 1,
        title: 'Padaria Aurora',
        description: 'Site para uma padaria de bairro.',
        category: 'Website',
        period: 'Jan — Mar 2026',
        year: '2026',
        link: 'https://example.com/padaria',
        hasGallery: true,
      },
      {
        id: 2,
        title: 'Clínica Norte',
        description: 'Site para uma clínica.',
        category: '',
        period: 'Jan — Mar 2025',
        year: '2025',
        link: undefined,
        hasGallery: false,
      },
      {
        id: 3,
        title: 'Café São Paulo',
        description: 'Aplicativo para uma cafeteria.',
        category: 'Web app',
        period: 'Jan — Mar 2024',
        year: '2024',
        link: undefined,
        hasGallery: false,
      },
    ]);
    expect(toTerminalProjects([])).toEqual([]);
  });
});

describe('serializeTerminalData', () => {
  test('escapes every < as \\u003c and round-trips through JSON', () => {
    const data: { lang: Lang; projects: TerminalProject[] } = {
      lang: 'en',
      projects: [
        {
          id: 9,
          title: '</script><script>alert("x")</script>',
          description: 'a < b and c > d',
          category: '<b>',
          period: 'Jan — Dec 2026',
          year: '2026',
          link: 'https://example.com/<path>',
          hasGallery: true,
        },
      ],
    };

    const json = serializeTerminalData(data);

    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c');
    expect(json).toBe(JSON.stringify(data).replace(/</g, '\\u003c'));
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe('completeTerminalCommand', () => {
  test('empty input returns no matches', () => {
    expect(completeTerminalCommand('', state())).toEqual({ value: null, matches: [] });
    expect(completeTerminalCommand('   ', state())).toEqual({ value: null, matches: [] });
  });

  test('completes single and multiple command names with a trailing space', () => {
    expect(completeTerminalCommand('he', state())).toEqual({ value: 'help ', matches: ['help '] });
    expect(completeTerminalCommand('HE', state())).toEqual({ value: 'help ', matches: ['help '] });
    expect(completeTerminalCommand('  op', state())).toEqual({
      value: 'open ',
      matches: ['open '],
    });
    expect(completeTerminalCommand('o', state())).toEqual({ value: 'open ', matches: ['open '] });
    expect(completeTerminalCommand('s', state())).toEqual({
      value: null,
      matches: ['services ', 'stack ', 'status '],
    });
    expect(completeTerminalCommand('c', state())).toEqual({
      value: null,
      matches: ['cat ', 'clear ', 'contact '],
    });
    expect(completeTerminalCommand('w', state())).toEqual({
      value: null,
      matches: ['whoami ', 'work '],
    });
    expect(completeTerminalCommand('zz', state())).toEqual({ value: null, matches: [] });
  });

  test('completes open arguments: sections, socials, project numbers, and slugs', () => {
    expect(completeTerminalCommand('open ', state())).toEqual({
      value: null,
      matches: [
        'open 01',
        'open 02',
        'open 03',
        'open about',
        'open cafe-sao-paulo',
        'open clinica-norte',
        'open contact',
        'open github',
        'open linkedin',
        'open padaria-aurora',
        'open services',
        'open work',
      ],
    });
    expect(completeTerminalCommand('open w', state())).toEqual({
      value: 'open work',
      matches: ['open work'],
    });
    expect(completeTerminalCommand('OPEN W', state())).toEqual({
      value: 'open work',
      matches: ['open work'],
    });
    expect(completeTerminalCommand('open c', state())).toEqual({
      value: null,
      matches: ['open cafe-sao-paulo', 'open clinica-norte', 'open contact'],
    });
    expect(completeTerminalCommand('open p', state())).toEqual({
      value: 'open padaria-aurora',
      matches: ['open padaria-aurora'],
    });
    expect(completeTerminalCommand('open 1', state())).toEqual({
      value: 'open 01',
      matches: ['open 01'],
    });
    expect(completeTerminalCommand('open 2', state())).toEqual({
      value: 'open 02',
      matches: ['open 02'],
    });
    expect(completeTerminalCommand('open 0', state())).toEqual({
      value: null,
      matches: ['open 01', 'open 02', 'open 03'],
    });
    expect(completeTerminalCommand('open z', state())).toEqual({ value: null, matches: [] });
  });

  test('completes theme modes and palettes', () => {
    expect(completeTerminalCommand('theme ', state())).toEqual({
      value: null,
      matches: [
        'theme blueprint',
        'theme bone',
        'theme copper',
        'theme dark',
        'theme grey',
        'theme light',
        'theme system',
      ],
    });
    expect(completeTerminalCommand('theme d', state())).toEqual({
      value: 'theme dark',
      matches: ['theme dark'],
    });
    expect(completeTerminalCommand('theme b', state())).toEqual({
      value: null,
      matches: ['theme blueprint', 'theme bone'],
    });
  });

  test('completes languages', () => {
    expect(completeTerminalCommand('lang ', state())).toEqual({
      value: null,
      matches: ['lang en', 'lang pt'],
    });
    expect(completeTerminalCommand('lang e', state())).toEqual({
      value: 'lang en',
      matches: ['lang en'],
    });
    expect(completeTerminalCommand('lang p', state('pt'))).toEqual({
      value: 'lang pt',
      matches: ['lang pt'],
    });
  });

  test('completes service ids in lowercase', () => {
    expect(completeTerminalCommand('services ', state())).toEqual({
      value: null,
      matches: ['services s.01', 'services s.02', 'services s.03'],
    });
    expect(completeTerminalCommand('services s.0', state())).toEqual({
      value: null,
      matches: ['services s.01', 'services s.02', 'services s.03'],
    });
    expect(completeTerminalCommand('SERVICES S.02', state())).toEqual({
      value: 'services s.02',
      matches: ['services s.02'],
    });
  });

  test('completes help command targets and cat file names', () => {
    expect(completeTerminalCommand('help ', state())).toEqual({
      value: null,
      matches: [
        'help about',
        'help cat',
        'help clear',
        'help contact',
        'help help',
        'help lang',
        'help ls',
        'help open',
        'help services',
        'help stack',
        'help status',
        'help theme',
        'help whoami',
        'help work',
      ],
    });
    expect(completeTerminalCommand('help o', state())).toEqual({
      value: 'help open',
      matches: ['help open'],
    });
    expect(completeTerminalCommand('help s', state())).toEqual({
      value: null,
      matches: ['help services', 'help stack', 'help status'],
    });
    expect(completeTerminalCommand('cat ', state())).toEqual({
      value: 'cat services.json',
      matches: ['cat services.json'],
    });
    expect(completeTerminalCommand('cat s', state('pt'))).toEqual({
      value: 'cat services.json',
      matches: ['cat services.json'],
    });
  });

  test('commands without arguments and unknown commands return no matches', () => {
    expect(completeTerminalCommand('whoami ', state())).toEqual({ value: null, matches: [] });
    expect(completeTerminalCommand('ls ', state())).toEqual({ value: null, matches: [] });
    expect(completeTerminalCommand('stack ', state())).toEqual({ value: null, matches: [] });
    expect(completeTerminalCommand('unknown ', state())).toEqual({ value: null, matches: [] });
  });
});

describe('localized terminal copy', () => {
  test('provides input, placeholder, output, help, and completion copy in both languages', () => {
    for (const lang of ['en', 'pt'] as const) {
      const terminal = content[lang].terminal;
      expect(terminal.inputLabel.length).toBeGreaterThan(0);
      expect(terminal.placeholder.length).toBeGreaterThan(0);
      expect(terminal.outputLabel.length).toBeGreaterThan(0);
      expect(terminal.helpHint.length).toBeGreaterThan(0);
      expect(terminal.messages.completions).toContain('{matches}');
    }
    expect(content.en.terminal.placeholder).not.toBe(content.pt.terminal.placeholder);
    expect(content.en.terminal.helpHint).not.toBe(content.pt.terminal.helpHint);
  });
});
