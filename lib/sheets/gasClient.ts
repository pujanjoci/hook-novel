import { revalidatePath } from 'next/cache';
import type { GasApiResponse, RemoteNovel, RemoteChapter, RemoteChapterListItem } from './types';

function getGasEndpoint(): string | undefined {
  return process.env.GAS_ENDPOINT?.trim() || undefined;
}

function getGasKey(): string | undefined {
  return process.env.GAS_KEY?.trim() || undefined;
}

export function getReaderRevalidateUrl(): string | undefined {
  return process.env.READER_REVALIDATE_URL?.trim() || undefined;
}

export function getPublicReaderUrl(): string {
  return (process.env.NEXT_PUBLIC_READER_URL || '').replace(/\/$/, '');
}

export function isSheetsConfigured(): boolean {
  return Boolean(getGasEndpoint() && getGasKey());
}

export function normalizeGenres(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((g) => String(g).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((g) => String(g).trim()).filter(Boolean);
        }
      } catch {
        // Fall through to comma split
      }
    }
    return trimmed
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeRemoteNovel(raw: Record<string, unknown>): RemoteNovel {
  return {
    id: String(raw.id ?? ''),
    slug: String(raw.slug ?? ''),
    title: String(raw.title ?? 'Untitled Novel'),
    author: String(raw.author ?? ''),
    synopsis: String(raw.synopsis ?? ''),
    coverUrl: String(raw.coverUrl ?? ''),
    genres: normalizeGenres(raw.genres),
    chapterCount: Number(raw.chapterCount) || 0,
    wordCount: Number(raw.wordCount) || 0,
    createdAt: String(raw.createdAt ?? ''),
    updatedAt: String(raw.updatedAt ?? ''),
    isPublished: raw.isPublished === true || raw.isPublished === 'true',
  };
}

export function normalizeRemoteChapterListItem(
  raw: Record<string, unknown>
): RemoteChapterListItem {
  const statusRaw = String(raw.status ?? 'draft');
  const status =
    statusRaw === 'published' || statusRaw === 'archived' || statusRaw === 'draft'
      ? statusRaw
      : 'draft';

  return {
    id: String(raw.id ?? ''),
    novelId: String(raw.novelId ?? ''),
    number: Number(raw.number) || 1,
    title: String(raw.title ?? 'Untitled Chapter'),
    wordCount: Number(raw.wordCount) || 0,
    status,
    createdAt: String(raw.createdAt ?? ''),
    publishedAt: raw.publishedAt ? String(raw.publishedAt) : null,
  };
}

export function normalizeRemoteChapter(raw: Record<string, unknown>): RemoteChapter {
  return {
    ...normalizeRemoteChapterListItem(raw),
    content: String(raw.content ?? ''),
  };
}

export async function fetchGAS<T>(
  action: string,
  options: {
    method?: 'GET' | 'POST';
    body?: Record<string, unknown>;
  } = {}
): Promise<GasApiResponse<T>> {
  const endpoint = getGasEndpoint();
  const apiKey = getGasKey();

  if (!endpoint) {
    return {
      success: false,
      data: null as T,
      error: 'GAS_ENDPOINT is not configured in .env.local',
    };
  }

  const { method = 'GET', body } = options;

  try {
    let url = endpoint;
    const fetchOptions: RequestInit = {
      method,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (method === 'GET') {
      const params = new URLSearchParams({ action });
      if (body) {
        for (const [k, v] of Object.entries(body)) {
          if (v !== undefined && v !== null) {
            params.set(k, String(v));
          }
        }
      }
      url = `${endpoint}?${params.toString()}`;
    } else {
      if (!apiKey) {
        return {
          success: false,
          data: null as T,
          error: 'GAS_KEY is not configured in .env.local',
        };
      }
      const params = new URLSearchParams({ action, key: apiKey });
      if (body?.id) params.set('id', String(body.id));
      if (body?.novelId) params.set('novelId', String(body.novelId));
      url = `${endpoint}?${params.toString()}`;
      fetchOptions.body = JSON.stringify(body || {});
    }

    const response = await fetch(url, fetchOptions);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return (await response.json()) as GasApiResponse<T>;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Google Sheets API error';
    return {
      success: false,
      data: null as T,
      error: message,
    };
  }
}

export async function notifyReaderRevalidate(slug?: string): Promise<void> {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/novels', 'layout');
    if (slug) {
      revalidatePath(`/novels/${slug}`, 'layout');
    }
  } catch {
    // Ignore revalidation errors outside Next.js request context
  }
}
