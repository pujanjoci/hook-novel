import { NextRequest, NextResponse } from 'next/server';
import {
  fetchGAS,
  normalizeRemoteChapter,
  notifyReaderRevalidate,
} from '@/lib/sheets/gasClient';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : undefined;
    const novelId = typeof body.novelId === 'string' ? body.novelId.trim() : '';
    const number = Number(body.number);
    const title = String(body.title ?? '').trim();
    const content = String(body.content ?? '');
    const statusRaw = String(body.status ?? 'draft');
    const status =
      statusRaw === 'published' || statusRaw === 'archived' || statusRaw === 'draft'
        ? statusRaw
        : 'draft';
    const novelSlug =
      typeof body.novelSlug === 'string' && body.novelSlug.trim()
        ? body.novelSlug.trim()
        : undefined;

    if (!novelId) {
      return NextResponse.json(
        { success: false, error: 'novelId is required' },
        { status: 400 }
      );
    }
    if (!title || !Number.isFinite(number) || number < 1) {
      return NextResponse.json(
        { success: false, error: 'Valid chapter title and number (>= 1) are required.' },
        { status: 400 }
      );
    }

    const action = id ? 'updateChapter' : 'createChapter';
    const gasBody: Record<string, unknown> = {
      ...(id ? { id } : {}),
      novelId,
      number,
      title,
      content,
      status,
    };

    const res = await fetchGAS<Record<string, unknown>>(action, {
      method: 'POST',
      body: gasBody,
    });

    if (!res.success || !res.data) {
      return NextResponse.json(
        { success: false, error: res.error || 'Failed to save chapter to Google Sheet' },
        { status: 502 }
      );
    }

    const normalized = normalizeRemoteChapter(res.data);
    await notifyReaderRevalidate(novelSlug);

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
