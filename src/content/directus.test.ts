import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  DIRECTUS_URL,
  directusAssetUrl,
  fetchProjects,
  type ImagesFrame,
  type Project,
  type ProjectImage,
  type ProjectImages,
  type WorkProject,
} from './directus';

const PROJECT_FIELDS =
  'id,start_date,end_date,link,images_frame,translations.languages_code,translations.title,translations.description,translations.category,images.id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.type';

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

function projectItem(overrides: Record<string, unknown> = {}) {
  return {
    id: 9,
    start_date: '2026-02-01',
    end_date: '2026-07-31',
    link: null,
    images_frame: 'desktop',
    images: [],
    translations: [
      {
        languages_code: 'en-US',
        title: 'ERP Climatizar',
        description: 'Management system.',
        category: 'Web app · ERP',
      },
      {
        languages_code: 'pt-BR',
        title: 'ERP Climatizar PT',
        description: 'Sistema de gestão.',
        category: 'Aplicativo web · ERP',
      },
    ],
    ...overrides,
  };
}

describe('fetchProjects', () => {
  test('requests the expected fields and sort order in both locales', async () => {
    const fetchMock = mockFetchJson({ data: [] });

    await fetchProjects('en');
    await fetchProjects('pt');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]![0]).toBe(
      `${DIRECTUS_URL}/items/projects?fields=${PROJECT_FIELDS}&sort=-start_date`,
    );
    expect(fetchMock.mock.calls[1]![0]).toBe(
      `${DIRECTUS_URL}/items/projects?fields=${PROJECT_FIELDS}&sort=-start_date`,
    );
  });

  test('uses a custom base URL when provided', async () => {
    const fetchMock = mockFetchJson({ data: [] });

    await fetchProjects('en', 'https://cms.example.com');

    expect(fetchMock.mock.calls[0]![0]).toBe(
      `https://cms.example.com/items/projects?fields=${PROJECT_FIELDS}&sort=-start_date`,
    );
  });

  test('selects the matching translation for en-US and pt-BR', async () => {
    mockFetchJson({ data: [projectItem()] });

    const en = await fetchProjects('en');
    const pt = await fetchProjects('pt');

    expect(en).toHaveLength(1);
    expect(en[0]).toMatchObject({
      id: 9,
      title: 'ERP Climatizar',
      description: 'Management system.',
      category: 'Web app · ERP',
    });

    expect(pt).toHaveLength(1);
    expect(pt[0]).toMatchObject({
      id: 9,
      title: 'ERP Climatizar PT',
      description: 'Sistema de gestão.',
      category: 'Aplicativo web · ERP',
    });
  });

  test('falls back from en-US to pt-BR and from pt-BR to en-US', async () => {
    const onlyPt = projectItem({
      id: 1,
      translations: [
        {
          languages_code: 'pt-BR',
          title: 'Somente PT',
          description: 'Descrição PT.',
          category: 'Web',
        },
      ],
    });
    const onlyEn = projectItem({
      id: 2,
      translations: [
        {
          languages_code: 'en-US',
          title: 'Only EN',
          description: 'Description EN.',
          category: 'Web',
        },
      ],
    });
    mockFetchJson({ data: [onlyPt, onlyEn] });

    const en = await fetchProjects('en');
    expect(en.map((project) => project.title)).toEqual(['Somente PT', 'Only EN']);

    const pt = await fetchProjects('pt');
    expect(pt.map((project) => project.title)).toEqual(['Somente PT', 'Only EN']);
  });

  test('uses the first usable translation in fallback order', async () => {
    mockFetchJson({
      data: [
        projectItem({
          title: 'ignored',
          translations: [
            {
              languages_code: 'en-US',
              title: 'Missing description',
              category: 'Web',
            },
            {
              languages_code: 'pt-BR',
              title: 'Fallback title',
              description: 'Fallback description.',
              category: 'Web',
            },
          ],
        }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      title: 'Fallback title',
      description: 'Fallback description.',
    });
  });

  test('skips projects without a usable translation', async () => {
    mockFetchJson({
      data: [
        projectItem({ id: 1, translations: [] }),
        projectItem({ id: 2, translations: 'not-an-array' }),
        projectItem({
          id: 3,
          translations: [
            {
              languages_code: 'fr-FR',
              title: 'Bonjour',
              description: 'Description.',
              category: 'Web',
            },
          ],
        }),
        projectItem({
          id: 4,
          translations: [
            {
              languages_code: 'en-US',
              title: '   ',
              description: 'Description.',
              category: 'Web',
            },
          ],
        }),
        projectItem({
          id: 5,
          translations: [
            {
              languages_code: 'pt-BR',
              title: 'Title',
              description: '   ',
              category: 'Web',
            },
          ],
        }),
        projectItem({ id: 6 }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result.map((project) => project.id)).toEqual([6]);
  });

  test('strips HTML from descriptions and decodes entities', async () => {
    mockFetchJson({
      data: [
        projectItem({
          id: 9,
          translations: [
            {
              languages_code: 'en-US',
              title: 'ERP Climatizar',
              description:
                '<p>Management <a href="https://example.com">system</a> &amp; tools&nbsp;&mdash; built with &quot;care&quot; &#39;and&#39; &#x26; speed.</p><p>Second&nbsp;line.</p>',
              category: 'Web app',
            },
          ],
        }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result[0]!.description).toBe(
      `Management system & tools — built with "care" 'and' & speed. Second line.`,
    );
  });

  test('decodes Latin-1 entities, ordinals, symbols and numeric entities and preserves unknown names', async () => {
    mockFetchJson({
      data: [
        projectItem({
          translations: [
            {
              languages_code: 'en-US',
              title: 'Entities',
              description:
                '<p>&Eacute;quipe &Ccedil;&atilde;o &Otilde; &ordf; &ordm; &Auml; &auml; &Ntilde; &ntilde; &Uuml; &uuml; &szlig; &amp; &constructor; &toString; &unknownentity; &#169; &#x26; &#X2A; &#X1F600;</p>',
              category: 'Web',
            },
          ],
        }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result[0]!.description).toBe(
      `Équipe Ção Õ ª º Ä ä Ñ ñ Ü ü ß & &constructor; &toString; &unknownentity; © & * 😀`,
    );
  });

  test('formats period and year in both locales, including cross-year ranges', async () => {
    mockFetchJson({
      data: [
        projectItem({
          id: 9,
          start_date: '2026-02-01',
          end_date: '2026-07-31',
        }),
        projectItem({
          id: 7,
          start_date: '2024-10-01',
          end_date: '2025-04-30',
        }),
      ],
    });

    const en = await fetchProjects('en');
    expect(en[0]).toMatchObject({ period: 'Feb — Jul 2026', year: '2026' });
    expect(en[1]).toMatchObject({ period: 'Oct 2024 — Apr 2025', year: '2025' });

    const pt = await fetchProjects('pt');
    expect(pt[0]).toMatchObject({ period: 'Fev — Jul 2026', year: '2026' });
    expect(pt[1]).toMatchObject({ period: 'Out 2024 — Abr 2025', year: '2025' });
  });

  test('uses every month abbreviation for each locale', async () => {
    const en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const pt = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    mockFetchJson({
      data: en.map((_, i) => {
        const month = String(i + 1).padStart(2, '0');
        return projectItem({
          id: i + 1,
          start_date: `2026-${month}-01`,
          end_date: `2026-${month}-28`,
        });
      }),
    });

    const enResult = await fetchProjects('en');
    expect(enResult.map((project) => project.period)).toEqual(
      en.map((month) => `${month} — ${month} 2026`),
    );

    const ptResult = await fetchProjects('pt');
    expect(ptResult.map((project) => project.period)).toEqual(
      pt.map((month) => `${month} — ${month} 2026`),
    );
  });

  test('normalizes links and categories', async () => {
    mockFetchJson({
      data: [
        projectItem({ id: 1, link: null }),
        projectItem({ id: 2, link: '' }),
        projectItem({ id: 3, link: '   ' }),
        projectItem({ id: 4, link: 42 }),
        projectItem({
          id: 5,
          link: '  https://maria-bonita.it/  ',
          translations: [
            {
              languages_code: 'en-US',
              title: 'Title',
              description: 'Description.',
              category: '  Web app  ',
            },
          ],
        }),
        projectItem({
          id: 6,
          translations: [
            {
              languages_code: 'en-US',
              title: 'Title',
              description: 'Description.',
            },
          ],
        }),
        projectItem({
          id: 7,
          translations: [
            {
              languages_code: 'en-US',
              title: 'Title',
              description: 'Description.',
              category: 123,
            },
          ],
        }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result.map((project) => project.link)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      'https://maria-bonita.it/',
      undefined,
      undefined,
    ]);
    expect(result.map((project) => project.category)).toEqual([
      'Web app · ERP',
      'Web app · ERP',
      'Web app · ERP',
      'Web app · ERP',
      'Web app',
      '',
      '',
    ]);

    const fifth: Project = result[4]!;
    expect(fifth.category).toBe('Web app');
    expect(fifth.link).toBe('https://maria-bonita.it/');
  });

  test('maps images with order, filtering and frame normalization', async () => {
    mockFetchJson({
      data: [
        projectItem({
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
        }),
        projectItem({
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
        }),
        projectItem({
          id: 5,
          images_frame: 'invalid',
          images: null,
        }),
      ],
    });

    const result: WorkProject[] = await fetchProjects('en');

    expect(result.map((project) => project.id)).toEqual([9, 7, 5]);

    const expectedImages: ProjectImage[] = [
      { id: 'file-first', width: 1080, height: 1920 },
      { id: 'file-second', width: 800, height: 600 },
    ];
    const expectedFrame: ImagesFrame = 'mobile';
    expect(result[0]).toMatchObject({
      images: expectedImages,
      imagesFrame: expectedFrame,
    });

    expect(result[1]).toMatchObject({
      images: [{ id: 'file-third', width: 1200, height: 900 }],
      imagesFrame: 'desktop',
    });

    expect(result[2]).toMatchObject({ images: [], imagesFrame: 'desktop' });

    const imagesPayload: ProjectImages = { images: expectedImages, imagesFrame: expectedFrame };
    expect(imagesPayload.images).toHaveLength(2);
  });

  test('skips malformed project items', async () => {
    mockFetchJson({
      data: [
        projectItem({ id: '9' }),
        projectItem({ id: undefined }),
        projectItem({ id: 1, start_date: 'not-a-date' }),
        projectItem({ id: 2, end_date: '2026-13-01' }),
        projectItem({ id: 3, start_date: null }),
        projectItem({ id: 4, end_date: undefined }),
        projectItem({ id: 5, start_date: '2026-02-30' }),
        projectItem({ id: 6 }),
      ],
    });

    const result = await fetchProjects('en');
    expect(result.map((project) => project.id)).toEqual([6]);
  });

  test('throws a clear error on a non-OK response', async () => {
    mockFetchJson({ data: [] }, { ok: false, status: 503 });

    await expect(fetchProjects('en')).rejects.toThrow(/Directus.*503/);
  });

  test('throws a clear error on invalid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('bad json');
        },
      }),
    );

    await expect(fetchProjects('en')).rejects.toThrow(/not valid JSON/);
  });

  test('throws a clear error on malformed or missing data', async () => {
    mockFetchJson({});
    await expect(fetchProjects('en')).rejects.toThrow(/Directus.*data/);

    mockFetchJson({ data: 'not-an-array' });
    await expect(fetchProjects('en')).rejects.toThrow(/Directus.*data/);

    mockFetchJson(null);
    await expect(fetchProjects('en')).rejects.toThrow(/Directus.*data/);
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
