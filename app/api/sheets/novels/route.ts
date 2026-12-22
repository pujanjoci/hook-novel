import { NextRequest, NextResponse } from 'next/server';
import {
  fetchGAS,
  normalizeGenres,
  normalizeRemoteNovel,
  notifyReaderRevalidate,
} from '@/lib/sheets/gasClient';

export async function GET() {
  const res = await fetchGAS<Record<string, unknown>[]>('getAllNovels');
  if (!res.success) {
    return NextResponse.json(
      { success: false, error: res.error || 'Failed to load novels from Google Sheet' },
      { status: 502 }
    );
  }

  const novels = Array.isArray(res.data)
    ? res.data.map((row) => normalizeRemoteNovel(row))
    : [];

  return NextResponse.json({ success: true, data: novels });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : undefined;
    const title = String(body.title ?? '').trim();
    const author = String(body.author ?? '').trim() || 'Unknown Author';
    const synopsis = String(body.synopsis ?? '').trim();
    const coverUrl = String(body.coverUrl ?? '').trim();
    const genres = normalizeGenres(body.genres);
    const isPublished = Boolean(body.isPublished);

    if (!title) {
      return NextResponse.json(
        { success: false, error: 'Novel title is required.' },
        { status: 400 }
      );
    }

    // Always include genres as string[] because Code.gs updateNovel expects an array
    const action = id ? 'updateNovel' : 'createNovel';
    const gasBody: Record<string, unknown> = {
      ...(id ? { id } : {}),
      title,
      author,
      synopsis,
      coverUrl,
      genres,
      isPublished,
    };

    const res = await fetchGAS<Record<string, unknown>>(action, {
      method: 'POST',
      body: gasBody,
    });

    if (!res.success || !res.data) {
      return NextResponse.json(
        { success: false, error: res.error || 'Failed to save novel to Google Sheet' },
        { status: 502 }
      );
    }

    const normalized = normalizeRemoteNovel(res.data);
    await notifyReaderRevalidate(normalized.slug);

    return NextResponse.json({ success: true, data: normalized });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Invalid request payload',
      },
      { status: 400 }
    );
  }
}
