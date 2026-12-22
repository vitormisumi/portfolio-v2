import type { Project } from './site';

export const DIRECTUS_URL = 'https://directus.vitormisumi.com';

export type ImagesFrame = 'mobile' | 'desktop';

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
  'id,images_frame,images.id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.type';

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

export async function fetchProjectImages(
  baseUrl = DIRECTUS_URL,
): Promise<Map<number, ProjectImages>> {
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

  const result = new Map<number, ProjectImages>();
  for (const item of payload.data) {
    if (!isObject(item) || typeof item.id !== 'number') continue;
    const entries = Array.isArray(item.images) ? item.images : [];
    const images = entries
      .map(toProjectImage)
      .filter((image): image is ProjectImage => image !== null);
    result.set(item.id, { images, imagesFrame: normalizeFrame(item.images_frame) });
  }
  return result;
}

export function withProjectImages(
  projects: Project[],
  imagesById: Map<number, ProjectImages>,
): WorkProject[] {
  return projects.map((project) => {
    const entry = imagesById.get(project.id);
    return {
      ...project,
      images: entry?.images ?? [],
      imagesFrame: entry?.imagesFrame ?? 'desktop',
    };
  });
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
