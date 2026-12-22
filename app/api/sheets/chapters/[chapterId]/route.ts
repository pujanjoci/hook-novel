import { NextRequest, NextResponse } from 'next/server';
import {
  fetchGAS,
  normalizeRemoteChapter,
  notifyReaderRevalidate,
} from '@/lib/sheets/gasClient';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ chapterId: string }> }
) {
  const { chapterId } = await context.params;
  if (!chapterId) {
    return NextResponse.json(
      { success: false, error: 'chapterId is required' },
      { status: 400 }
    );
  }

  const res = await fetchGAS<Record<string, unknown>>('getChapterById', {
    body: { id: chapterId },
  });

  if (!res.success || !res.data) {
    return NextResponse.json(
      { success: false, error: res.error || 'Chapter not found in Google Sheet' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    data: normalizeRemoteChapter(res.data),
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ chapterId: string }> }
) {
  const { chapterId } = await context.params;
  if (!chapterId) {
    return NextResponse.json(
      { success: false, error: 'chapterId is required' },
      { status: 400 }
    );
  }

  const res = await fetchGAS<{ deleted: boolean }>('deleteChapter', {
    method: 'POST',
    body: { id: chapterId },
  });

  if (!res.success) {
    return NextResponse.json(
      { success: false, error: res.error || 'Failed to delete chapter from Google Sheet' },
      { status: 502 }
    );
  }

  await notifyReaderRevalidate();
  return NextResponse.json({ success: true, data: { deleted: true } });
}
