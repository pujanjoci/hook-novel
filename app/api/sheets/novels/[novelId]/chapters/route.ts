import { NextRequest, NextResponse } from 'next/server';
import {
  fetchGAS,
  normalizeRemoteChapter,
  normalizeRemoteChapterListItem,
} from '@/lib/sheets/gasClient';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ novelId: string }> }
) {
  const { novelId } = await context.params;
  const includeContent = request.nextUrl.searchParams.get('includeContent') === 'true';

  if (!novelId) {
    return NextResponse.json(
      { success: false, error: 'novelId is required' },
      { status: 400 }
    );
  }

  const listRes = await fetchGAS<Record<string, unknown>[]>('getAllChapters', {
    body: { novelId },
  });

  if (!listRes.success) {
    return NextResponse.json(
      { success: false, error: listRes.error || 'Failed to load chapters from Google Sheet' },
      { status: 502 }
    );
  }

  const listItems = Array.isArray(listRes.data)
    ? listRes.data
        .map((row) => normalizeRemoteChapterListItem(row))
        .sort((a, b) => a.number - b.number)
    : [];

  if (!includeContent) {
    return NextResponse.json({ success: true, data: listItems });
  }

  // Fetch full chapter bodies in small batches of 4 to avoid GAS throttling
  const fullChapters = [];
  const batchSize = 4;
  for (let i = 0; i < listItems.length; i += batchSize) {
    const chunk = listItems.slice(i, i + batchSize);
    const results = await Promise.all(
      chunk.map(async (item) => {
        const chRes = await fetchGAS<Record<string, unknown>>('getChapterById', {
          body: { id: item.id },
        });
        if (chRes.success && chRes.data) {
          return normalizeRemoteChapter(chRes.data);
        }
        return { ...item, content: '' };
      })
    );
    fullChapters.push(...results);
  }

  fullChapters.sort((a, b) => a.number - b.number);
  return NextResponse.json({ success: true, data: fullChapters });
}
