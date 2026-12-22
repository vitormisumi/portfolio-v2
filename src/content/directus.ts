import type { Lang } from './site';

export const DIRECTUS_URL = 'https://directus.vitormisumi.com';

export type ImagesFrame = 'mobile' | 'desktop';

export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  period: string;
  year: string;
  link?: string;
}

export interface ProjectImage {
  id: string;
  width: number;
  height: number;
}

export interface ProjectImages {
  images: ProjectImage[];
  imagesFrame: ImagesFrame;
}

export interface WorkProject extends Project {
  images: ProjectImage[];
  imagesFrame: ImagesFrame;
}

const PROJECT_FIELDS =
  'id,start_date,end_date,link,images_frame,translations.languages_code,translations.title,translations.description,translations.category,images.id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.type';

const LANG_CODES: Record<Lang, string> = {
  en: 'en-US',
  pt: 'pt-BR',
};

const FALLBACK_CODES = ['en-US', 'pt-BR'];

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  bull: '•',
  middot: '·',
  deg: '°',
  times: '×',
  divide: '÷',
  pound: '£',
  euro: '€',
  aacute: 'á',
  acirc: 'â',
  agrave: 'à',
  atilde: 'ã',
  ccedil: 'ç',
  eacute: 'é',
  ecirc: 'ê',
  egrave: 'è',
  iacute: 'í',
  ntilde: 'ñ',
  oacute: 'ó',
  ocirc: 'ô',
  ograve: 'ò',
  otilde: 'õ',
  uacute: 'ú',
  ucirc: 'û',
  ugrave: 'ù',
};

const BLOCK_TAG_RE =
  /<\/?(?:p|div|br|hr|li|ul|ol|dl|dt|dd|h[1-6]|blockquote|pre|section|article|header|footer|nav|aside|main|table|thead|tbody|tfoot|tr|td|th|figure|figcaption)\b[^>]*>/gi;

interface ParsedDate {
  year: number;
  month: number;
}

interface ParsedTranslation {
  title: string;
  description: string;
  category: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeFrame(value: unknown): ImagesFrame {
  return value === 'mobile' || value === 'desktop' ? value : 'desktop';
}

function toProjectImage(entry: unknown): ProjectImage | null {
  if (!isObject(entry)) return null;
  const file = entry.directus_files_id;
  if (!isObject(file)) return null;
  const { id, width, height, type } = file;
  if (typeof id !== 'string' || typeof type !== 'string' || !type.startsWith('image/')) {
    return null;
  }
  if (typeof width !== 'number' || typeof height !== 'number') return null;
  return { id, width, height };
}

function decodeCodePoint(code: number, fallback: string): string {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return fallback;
  try {
    return String.fromCodePoint(code);
  } catch {
    return fallback;
  }
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (match, hex: string) =>
      decodeCodePoint(Number.parseInt(hex, 16), match),
    )
    .replace(/&#(\d+);/g, (match, dec: string) => decodeCodePoint(Number.parseInt(dec, 10), match))
    .replace(/&([a-zA-Z][a-zA-Z0-9]+);/g, (match, name: string) => NAMED_ENTITIES[name] ?? match);
}

function htmlToPlainText(value: string): string {
  const withoutHidden = value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const spaced = withoutHidden.replace(BLOCK_TAG_RE, ' ');
  const stripped = spaced.replace(/<[^>]*>/g, '');
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
}

function parseDate(value: unknown): ParsedDate | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return null;

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return null;

  return { year, month };
}

function formatPeriod(start: ParsedDate, end: ParsedDate, lang: Lang): string {
  const months = MONTHS[lang];
  const startLabel = `${months[start.month - 1]} ${start.year}`;
  const endLabel = `${months[end.month - 1]} ${end.year}`;
  if (start.year === end.year) {
    return `${months[start.month - 1]} — ${months[end.month - 1]} ${end.year}`;
  }
  return `${startLabel} — ${endLabel}`;
}

function usableTranslation(value: unknown): ParsedTranslation | null {
  if (!isObject(value)) return null;
  if (typeof value.title !== 'string' || typeof value.description !== 'string') return null;

  const title = value.title.trim();
  if (title.length === 0) return null;

  const description = htmlToPlainText(value.description);
  if (description.length === 0) return null;

  const category = typeof value.category === 'string' ? value.category.trim() : '';
  return { title, description, category };
}

function selectTranslation(item: Record<string, unknown>, lang: Lang): ParsedTranslation | null {
  if (!Array.isArray(item.translations)) return null;

  const codes = [LANG_CODES[lang], ...FALLBACK_CODES].filter(
    (code, index, all) => all.indexOf(code) === index,
  );

  for (const code of codes) {
    for (const entry of item.translations) {
      if (!isObject(entry) || entry.languages_code !== code) continue;
      const translation = usableTranslation(entry);
      if (translation) return translation;
    }
  }
  return null;
}

function toWorkProject(item: unknown, lang: Lang): WorkProject | null {
  if (!isObject(item)) return null;
  if (typeof item.id !== 'number' || !Number.isFinite(item.id)) return null;

  const start = parseDate(item.start_date);
  const end = parseDate(item.end_date);
  if (!start || !end) return null;

  const translation = selectTranslation(item, lang);
  if (!translation) return null;

  const entries = Array.isArray(item.images) ? item.images : [];
  const images = entries
    .map(toProjectImage)
    .filter((image): image is ProjectImage => image !== null);

  const rawLink = typeof item.link === 'string' ? item.link.trim() : '';
  const link = rawLink.length > 0 ? rawLink : undefined;

  return {
    id: item.id,
    title: translation.title,
    description: translation.description,
    category: translation.category,
    period: formatPeriod(start, end, lang),
    year: String(end.year),
    link,
    images,
    imagesFrame: normalizeFrame(item.images_frame),
  };
}

export async function fetchProjects(lang: Lang, baseUrl = DIRECTUS_URL): Promise<WorkProject[]> {
  const url = `${baseUrl}/items/projects?fields=${PROJECT_FIELDS}&sort=-start_date`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Directus request failed with status ${response.status}: ${url}`);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Directus response is not valid JSON');
  }

  if (!isObject(payload) || !Array.isArray(payload.data)) {
    throw new Error('Directus response is malformed: expected a "data" array');
  }

  const projects: WorkProject[] = [];
  for (const item of payload.data) {
    const project = toWorkProject(item, lang);
    if (project) projects.push(project);
  }
  return projects;
}

export function directusAssetUrl(
  fileId: string,
  options: { width?: number; height?: number } = {},
): string {
  const params = new URLSearchParams();
  if (options.width !== undefined) params.set('width', String(options.width));
  if (options.height !== undefined) params.set('height', String(options.height));
  params.set('format', 'auto');
  return `${DIRECTUS_URL}/assets/${encodeURIComponent(fileId)}?${params.toString()}`;
}
