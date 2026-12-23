import type { WorkProject } from '../content/directus';
import { content, socials, type Lang, type TerminalCommand } from '../content/site';
import { MODES, PALETTES, type ThemePalette, type ThemeMode } from './theme';

export interface TerminalProject {
  id: number;
  title: string;
  description: string;
  category: string;
  period: string;
  year: string;
  link?: string;
  hasGallery: boolean;
}

export interface TerminalState {
  lang: Lang;
  mode: ThemeMode;
  palette: ThemePalette;
  projects: TerminalProject[];
}

export interface TerminalLine {
  kind: 'input' | 'output' | 'ok' | 'error' | 'hint' | 'help';
  text: string;
  detail?: string;
}

export type TerminalEffect =
  | { type: 'scroll-section'; section: 'work' | 'services' | 'about' | 'contact' }
  | { type: 'open-project'; id: number }
  | { type: 'open-url'; url: string }
  | { type: 'set-theme-mode'; mode: ThemeMode }
  | { type: 'set-palette'; palette: ThemePalette }
  | { type: 'switch-language'; lang: Lang }
  | { type: 'clear' };

export interface TerminalResult {
  lines: TerminalLine[];
  effect?: TerminalEffect;
}

const COMMANDS: TerminalCommand[] = [
  'help',
  'ls',
  'open',
  'work',
  'services',
  'about',
  'stack',
  'contact',
  'theme',
  'lang',
  'clear',
  'whoami',
  'cat',
  'status',
];

const SECTIONS = ['work', 'services', 'about', 'contact'] as const;
type Section = (typeof SECTIONS)[number];

const SOCIAL_NETWORKS = ['github', 'linkedin'] as const;
type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

const SOCIAL_NAMES: Record<SocialNetwork, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
};

function line(kind: TerminalLine['kind'], text: string): TerminalLine {
  return { kind, text };
}

function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}

function padIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isSection(value: string): value is Section {
  return (SECTIONS as readonly string[]).includes(value);
}

function isSocialNetwork(value: string): value is SocialNetwork {
  return (SOCIAL_NETWORKS as readonly string[]).includes(value);
}

function isTerminalCommand(value: string): value is TerminalCommand {
  return (COMMANDS as readonly string[]).includes(value);
}

export function toTerminalProjects(projects: WorkProject[]): TerminalProject[] {
  return projects.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    category: project.category,
    period: project.period,
    year: project.year,
    link: project.link,
    hasGallery: project.images.length > 0,
  }));
}

export function serializeTerminalData(data: { lang: Lang; projects: TerminalProject[] }): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function helpLine(entry: { usage: string; description: string }, width?: number): TerminalLine {
  const text = width === undefined ? entry.usage : entry.usage.padEnd(width);
  return { kind: 'help', text, detail: entry.description };
}

function runHelp(args: string[], lang: Lang): TerminalResult {
  const terminal = content[lang].terminal;
  const messages = terminal.messages;
  if (args.length === 0) {
    const width = Math.max(...COMMANDS.map((command) => terminal.commands[command].usage.length));
    return {
      lines: COMMANDS.map((command) => helpLine(terminal.commands[command], width)),
    };
  }
  const target = args[0]!.toLowerCase();
  if (isTerminalCommand(target)) {
    return { lines: [helpLine(terminal.commands[target])] };
  }
  return {
    lines: [line('error', format(messages.helpUnknown, { target }))],
  };
}

function runLs(state: TerminalState): TerminalResult {
  const terminal = content[state.lang].terminal;
  const messages = terminal.messages;
  const lines: TerminalLine[] = [
    line('output', `${messages.sectionsLabel}: ${SECTIONS.join(' ')}`),
    line('output', `${messages.projectsLabel}:`),
  ];
  if (state.projects.length === 0) {
    lines.push(line('output', messages.noProjects));
  } else {
    state.projects.forEach((project, index) => {
      lines.push(line('output', `${padIndex(index)}  ${project.title}`));
    });
  }
  return { lines };
}

function runOpen(args: string[], state: TerminalState): TerminalResult {
  const messages = content[state.lang].terminal.messages;
  const target = args.join(' ').trim();
  const lower = target.toLowerCase();
  if (!lower) {
    return {
      lines: [line('error', messages.openMissing), line('hint', messages.openHint)],
    };
  }
  if (isSection(lower)) {
    return {
      lines: [line('ok', format(messages.openingSection, { target: lower }))],
      effect: { type: 'scroll-section', section: lower },
    };
  }
  if (isSocialNetwork(lower)) {
    return {
      lines: [line('ok', format(messages.openingSocial, { name: SOCIAL_NAMES[lower] }))],
      effect: { type: 'open-url', url: socials[lower] },
    };
  }

  let match: TerminalProject | undefined;
  if (/^\d+$/.test(lower)) {
    const index = Number.parseInt(lower, 10);
    if (index >= 1 && index <= state.projects.length) {
      match = state.projects[index - 1];
    }
  } else {
    const slug = slugify(target);
    const matches = slug ? state.projects.filter((project) => slugify(project.title) === slug) : [];
    if (matches.length > 1) {
      return {
        lines: [
          line(
            'error',
            format(messages.openAmbiguous, {
              target: lower,
              matches: matches.map((project) => project.title).join(', '),
            }),
          ),
        ],
      };
    }
    match = matches[0];
  }

  if (!match) {
    return {
      lines: [
        line('error', format(messages.openUnknown, { target: lower })),
        line('hint', messages.openHint),
      ],
    };
  }
  return {
    lines: [line('ok', format(messages.openingProject, { title: match.title }))],
    effect: { type: 'open-project', id: match.id },
  };
}

function runWork(state: TerminalState): TerminalResult {
  const site = content[state.lang];
  const messages = site.terminal.messages;
  const lines: TerminalLine[] = [line('output', site.work.title)];
  if (state.projects.length === 0) {
    lines.push(line('output', messages.noProjects));
  } else {
    state.projects.forEach((project, index) => {
      const parts = [padIndex(index), project.title];
      if (project.category.length > 0) parts.push(project.category);
      parts.push(project.year);
      lines.push(line('output', parts.join('  ')));
    });
  }
  return { lines };
}

function runServices(args: string[], state: TerminalState): TerminalResult {
  const site = content[state.lang];
  const messages = site.terminal.messages;
  const services = site.services.items;
  const target = args.join(' ').trim();
  if (!target) {
    const lines: TerminalLine[] = [line('output', site.services.title)];
    for (const service of services) {
      lines.push(line('output', `${service.id}  ${service.title}`));
      lines.push(line('output', service.summary));
    }
    return { lines };
  }

  const lower = target.toLowerCase();
  const slug = slugify(target);
  const index = /^\d+$/.test(lower) ? Number.parseInt(lower, 10) : Number.NaN;
  const matches = services.filter(
    (service, serviceIndex) =>
      service.id.toLowerCase() === lower ||
      (Number.isFinite(index) && index === serviceIndex + 1) ||
      (slug !== '' && slugify(service.title) === slug),
  );

  if (matches.length === 0) {
    return {
      lines: [line('error', format(messages.serviceUnknown, { target: lower }))],
    };
  }
  if (matches.length > 1) {
    return {
      lines: [
        line(
          'error',
          format(messages.serviceAmbiguous, {
            target: lower,
            matches: matches.map((service) => service.id).join(', '),
          }),
        ),
      ],
    };
  }

  const service = matches[0]!;
  return {
    lines: [
      line('output', `${service.id}  ${service.title}`),
      line('output', service.summary),
      ...service.items.map((item) => line('output', `+ ${item}`)),
    ],
  };
}

function runTheme(args: string[], state: TerminalState): TerminalResult {
  const site = content[state.lang];
  const terminal = site.terminal;
  const messages = terminal.messages;
  const theme = site.theme;
  const target = args.join(' ').trim().toLowerCase();
  if (!target) {
    return {
      lines: [
        line(
          'output',
          format(messages.themeCurrent, {
            mode: theme.modes[state.mode],
            palette: theme.schemes[state.palette],
          }),
        ),
        line('output', format(messages.usageLine, { usage: terminal.commands.theme.usage })),
      ],
    };
  }
  if ((MODES as readonly string[]).includes(target)) {
    const mode = target as ThemeMode;
    return {
      lines: [line('ok', format(messages.themeModeSet, { mode: theme.modes[mode] }))],
      effect: { type: 'set-theme-mode', mode },
    };
  }
  if ((PALETTES as readonly string[]).includes(target)) {
    const palette = target as ThemePalette;
    return {
      lines: [line('ok', format(messages.themePaletteSet, { palette: theme.schemes[palette] }))],
      effect: { type: 'set-palette', palette },
    };
  }
  return {
    lines: [
      line(
        'error',
        format(messages.themeInvalid, {
          target,
          values: [...MODES, ...PALETTES].join(', '),
        }),
      ),
    ],
  };
}

function runLang(args: string[], state: TerminalState): TerminalResult {
  const messages = content[state.lang].terminal.messages;
  const target = args.join(' ').trim().toLowerCase();
  if (!target) {
    return {
      lines: [
        line('output', format(messages.langCurrent, { lang: messages.langNames[state.lang] })),
      ],
    };
  }
  if (target !== 'en' && target !== 'pt') {
    return {
      lines: [line('error', format(messages.langInvalid, { target, values: 'en, pt' }))],
    };
  }
  if (target === state.lang) {
    return {
      lines: [line('output', format(messages.langSame, { lang: messages.langNames[target] }))],
    };
  }
  return {
    lines: [line('ok', format(messages.langSwitching, { lang: messages.langNames[target] }))],
    effect: { type: 'switch-language', lang: target },
  };
}

export function executeTerminalCommand(input: string, state: TerminalState): TerminalResult {
  const trimmed = input.trim();
  if (!trimmed) return { lines: [] };

  const tokens = trimmed.split(/\s+/);
  const rawCommand = tokens[0]!.toLowerCase();
  const command = rawCommand === '?' ? 'help' : rawCommand;
  const args = tokens.slice(1);
  const site = content[state.lang];
  const terminal = site.terminal;
  const messages = terminal.messages;

  switch (command) {
    case 'whoami':
      return { lines: [line('output', terminal.whoamiOut)] };
    case 'cat': {
      const target = args.join(' ').trim().toLowerCase();
      if (!target) {
        return { lines: [line('error', messages.catMissing)] };
      }
      if (target === 'services.json') {
        return { lines: [line('output', terminal.servicesJson)] };
      }
      return {
        lines: [line('error', format(messages.catUnknown, { target }))],
      };
    }
    case 'status':
      return {
        lines: [
          line(
            'ok',
            format(messages.statusLine, {
              status: terminal.statusOut,
              modeLabel: site.theme.modeLabel,
              mode: site.theme.modes[state.mode],
              paletteLabel: site.theme.schemeLabel,
              palette: site.theme.schemes[state.palette],
              langLabel: site.nav.langLabel,
              lang: messages.langNames[state.lang],
            }),
          ),
        ],
      };
    case 'help':
      return runHelp(args, state.lang);
    case 'ls':
      return runLs(state);
    case 'open':
      return runOpen(args, state);
    case 'work':
      return runWork(state);
    case 'services':
      return runServices(args, state);
    case 'about':
      return {
        lines: [
          line('output', site.about.title),
          ...site.about.facts.map((fact) => line('output', `${fact.label}: ${fact.value}`)),
        ],
      };
    case 'stack':
      return {
        lines: site.stack.map((entry) =>
          line('output', `${entry.label}: ${entry.items.join(', ')}`),
        ),
      };
    case 'contact':
      return {
        lines: [
          line('output', site.contact.note),
          line('output', `GitHub: ${socials.github}`),
          line('output', `LinkedIn: ${socials.linkedin}`),
        ],
      };
    case 'theme':
      return runTheme(args, state);
    case 'lang':
      return runLang(args, state);
    case 'clear':
      return {
        lines: [line('hint', terminal.helpHint)],
        effect: { type: 'clear' },
      };
    default:
      return {
        lines: [
          line('error', format(messages.unknownCommand, { command: rawCommand })),
          line('hint', terminal.helpHint),
        ],
      };
  }
}

function argumentCandidates(command: TerminalCommand, state: TerminalState): string[] {
  switch (command) {
    case 'open': {
      const candidates: string[] = [...SECTIONS, ...SOCIAL_NETWORKS];
      state.projects.forEach((project, index) => {
        candidates.push(String(index + 1).padStart(2, '0'));
        const slug = slugify(project.title);
        if (slug) candidates.push(slug);
      });
      return candidates;
    }
    case 'theme':
      return [...MODES, ...PALETTES];
    case 'lang':
      return ['en', 'pt'];
    case 'services':
      return content[state.lang].services.items.map((service) => service.id.toLowerCase());
    case 'help':
      return COMMANDS;
    case 'cat':
      return ['services.json'];
    default:
      return [];
  }
}

function argumentMatches(command: TerminalCommand, candidate: string, prefix: string): boolean {
  if (prefix === '') return true;
  if (candidate.startsWith(prefix)) return true;
  if (command === 'open' && /^\d+$/.test(candidate) && /^\d+$/.test(prefix)) {
    return String(Number(candidate)).startsWith(prefix);
  }
  return false;
}

function resolveCompletion(matches: string[]): { value: string | null; matches: string[] } {
  const sorted = [...new Set(matches)].sort();
  if (sorted.length === 1) {
    return { value: sorted[0]!, matches: sorted };
  }
  return { value: null, matches: sorted };
}

export function completeTerminalCommand(
  input: string,
  state: TerminalState,
): { value: string | null; matches: string[] } {
  const trimmed = input.trimStart();
  if (!trimmed.trim()) return { value: null, matches: [] };

  const spaceMatch = /^(\S+)(\s+)([\s\S]*)$/.exec(trimmed);
  if (!spaceMatch) {
    const prefix = trimmed.toLowerCase();
    const matches = COMMANDS.filter((command) => command.startsWith(prefix)).map(
      (command) => `${command} `,
    );
    return resolveCompletion(matches);
  }

  const rawCommand = spaceMatch[1]!.toLowerCase();
  const argPrefix = spaceMatch[3]!.trim().toLowerCase();
  const command = rawCommand === '?' ? 'help' : rawCommand;
  if (!isTerminalCommand(command)) return { value: null, matches: [] };

  const matches = argumentCandidates(command, state)
    .filter((candidate) => argumentMatches(command, candidate, argPrefix))
    .map((candidate) => `${command} ${candidate}`);
  return resolveCompletion(matches);
}
