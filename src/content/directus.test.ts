import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Project } from './site';
import {
  DIRECTUS_URL,
  directusAssetUrl,
  fetchProjectImages,
  withProjectImages,
  type ImagesFrame,
  type ProjectImage,
  type ProjectImages,
} from './directus';

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockFetchJson(payload: unknown, init: { ok?: boolean; status?: number } = {}) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => payload,
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('fetchProjectImages', () => {
  test('requests the expected fields and sort order', async () => {
    const fetchMock = mockFetchJson({ data: [] });

    await fetchProjectImages();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]![0]).toBe(
      `${DIRECTUS_URL}/items/projects?fields=id,images_frame,images.id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.type&sort=-start_date`,
    );
  });

  test('uses a custom base URL when provided', async () => {
    const fetchMock = mockFetchJson({ data: [] });

    await fetchProjectImages('https://cms.example.com');

    expect(fetchMock.mock.calls[0]![0]).toBe(
      'https://cms.example.com/items/projects?fields=id,images_frame,images.id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.type&sort=-start_date',
    );
  });

  test('maps projects by id, keeps image order and filters non-image files', async () => {
    mockFetchJson({
      data: [
        {
          id: 9,
          images_frame: 'mobile',
          images: [
            {
              id: 1,
              directus_files_id: {
                id: 'file-first',
                width: 1080,
                height: 1920,
                type: 'image/webp',
              },
            },
            {
              id: 2,
              directus_files_id: {
                id: 'file-video',
                width: 1920,
                height: 1080,
                type: 'video/mp4',
              },
            },
            {
              id: 3,
              directus_files_id: {
                id: 'file-second',
                width: 800,
                height: 600,
                type: 'image/png',
              },
            },
          ],
        },
        {
          id: 7,
          images: [
            {
              id: 4,
              directus_files_id: {
                id: 'file-third',
                width: 1200,
                height: 900,
                type: 'image/jpeg',
              },
            },
          ],
        },
        {
          id: 5,
          images_frame: 'invalid',
          images: null,
        },
      ],
    });

    const result = await fetchProjectImages();

    expect(Array.from(result.keys())).toEqual([9, 7, 5]);

    expect(result.get(9)).toEqual({
      images: [
        { id: 'file-first', width: 1080, height: 1920 },
        { id: 'file-second', width: 800, height: 600 },
      ],
      imagesFrame: 'mobile',
    });

    expect(result.get(7)).toEqual({
      images: [{ id: 'file-third', width: 1200, height: 900 }],
      imagesFrame: 'desktop',
    });

    expect(result.get(5)).toEqual({ images: [], imagesFrame: 'desktop' });
  });

  test('throws a clear error on a non-OK response', async () => {
    mockFetchJson({ data: [] }, { ok: false, status: 503 });

    await expect(fetchProjectImages()).rejects.toThrow(/Directus.*503/);
  });

  test('throws a clear error on malformed or missing data', async () => {
    mockFetchJson({});
    await expect(fetchProjectImages()).rejects.toThrow(/Directus.*data/);

    mockFetchJson({ data: 'not-an-array' });
    await expect(fetchProjectImages()).rejects.toThrow(/Directus.*data/);

    mockFetchJson(null);
    await expect(fetchProjectImages()).rejects.toThrow(/Directus.*data/);
  });
});

describe('withProjectImages', () => {
  test('preserves local order, metadata and links and defaults missing projects', () => {
    const projects: Project[] = [
      {
        id: 9,
        title: 'First',
        description: 'First description',
        category: 'Web app',
        period: '2026',
        year: '2026',
        link: 'https://first.example.com/',
      },
      {
        id: 5,
        title: 'Second',
        description: 'Second description',
        category: 'Website',
        period: '2025',
        year: '2025',
      },
      {
        id: 2,
        title: 'Third',
        description: 'Third description',
        category: 'E-commerce',
        period: '2024',
        year: '2024',
        link: 'https://third.example.com/',
      },
    ];

    const images: ProjectImage[] = [{ id: 'img-1', width: 100, height: 200 }];
    const imagesFrame: ImagesFrame = 'mobile';
    const imagesById = new Map<number, ProjectImages>([
      [9, { images, imagesFrame }],
      [2, { images: [{ id: 'img-2', width: 300, height: 400 }], imagesFrame: 'desktop' }],
    ]);

    const result = withProjectImages(projects, imagesById);

    expect(result).toHaveLength(3);
    expect(result.map((project) => project.id)).toEqual([9, 5, 2]);

    expect(result[0]).toEqual({ ...projects[0], images, imagesFrame });
    expect(result[1]).toEqual({ ...projects[1], images: [], imagesFrame: 'desktop' });
    expect(result[2]).toEqual({
      ...projects[2],
      images: [{ id: 'img-2', width: 300, height: 400 }],
      imagesFrame: 'desktop',
    });
  });
});

describe('directusAssetUrl', () => {
  test('encodes the file id and always includes format=auto', () => {
    expect(directusAssetUrl('abc-123')).toBe(`${DIRECTUS_URL}/assets/abc-123?format=auto`);
    expect(directusAssetUrl('a/b c.png')).toBe(`${DIRECTUS_URL}/assets/a%2Fb%20c.png?format=auto`);
  });

  test('includes width and height when provided in a deterministic order', () => {
    expect(directusAssetUrl('abc-123', { width: 800 })).toBe(
      `${DIRECTUS_URL}/assets/abc-123?width=800&format=auto`,
    );
    expect(directusAssetUrl('abc-123', { height: 600 })).toBe(
      `${DIRECTUS_URL}/assets/abc-123?height=600&format=auto`,
    );
    expect(directusAssetUrl('abc-123', { width: 800, height: 600 })).toBe(
      `${DIRECTUS_URL}/assets/abc-123?width=800&height=600&format=auto`,
    );
  });
});
