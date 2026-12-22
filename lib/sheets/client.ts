import { Chapter, StoryBibleData } from '@/types/novel';
import {
  createBlankStoryBibleData,
  generateId,
  countWords,
} from '@/lib/storage/localStorage';
import {
  htmlToPlainText,
  plainTextToHtml,
  sanitizeRichHtml,
} from '@/lib/editor/richText';
import type {
  ChapterSyncState,
  RemoteChapter,
  RemoteChapterListItem,
  RemoteChapterStatus,
  RemoteNovel,
  SheetsStatusResponse,
} from './types';

export function getReaderBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_READER_URL || '').replace(/\/$/, '');
}

export async function getSheetsStatus(): Promise<SheetsStatusResponse> {
  const res = await fetch('/api/sheets/status', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to check Google Sheets status');
  }
  return (await res.json()) as SheetsStatusResponse;
}

export async function fetchRemoteNovels(): Promise<RemoteNovel[]> {
  const res = await fetch('/api/sheets/novels', { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to fetch novels from Google Sheet');
  }
  return json.data as RemoteNovel[];
}

export async function saveRemoteNovel(payload: {
  id?: string;
  title: string;
  author: string;
  synopsis: string;
  coverUrl: string;
  genres: string[];
  isPublished: boolean;
}): Promise<RemoteNovel> {
  const res = await fetch('/api/sheets/novels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to save novel to Google Sheet');
  }
  return json.data as RemoteNovel;
}

export async function fetchRemoteChapters(
  novelId: string,
  includeContent: true
): Promise<RemoteChapter[]>;
export async function fetchRemoteChapters(
  novelId: string,
  includeContent?: false
): Promise<RemoteChapterListItem[]>;
export async function fetchRemoteChapters(
  novelId: string,
  includeContent = false
): Promise<RemoteChapter[] | RemoteChapterListItem[]> {
  const url = `/api/sheets/novels/${encodeURIComponent(novelId)}/chapters?includeContent=${includeContent ? 'true' : 'false'}`;
  const res = await fetch(url, { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to fetch chapters from Google Sheet');
  }
  return json.data;
}

export async function fetchRemoteChapterById(chapterId: string): Promise<RemoteChapter> {
  const res = await fetch(`/api/sheets/chapters/${encodeURIComponent(chapterId)}`, {
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to fetch chapter from Google Sheet');
  }
  return json.data as RemoteChapter;
}

export async function saveRemoteChapter(payload: {
  id?: string;
  novelId: string;
  number: number;
  title: string;
  content: string;
  status: RemoteChapterStatus;
  novelSlug?: string;
}): Promise<RemoteChapter> {
  const res = await fetch('/api/sheets/chapters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to save chapter to Google Sheet');
  }
  return json.data as RemoteChapter;
}

export async function deleteRemoteChapter(chapterId: string): Promise<void> {
  const res = await fetch(`/api/sheets/chapters/${encodeURIComponent(chapterId)}`, {
    method: 'DELETE',
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to delete chapter from Google Sheet');
  }
}

export function prepareChapterContentForSheet(chapter: Chapter): string {
  const html = (chapter.contentHtml || '').trim();
  if (html && /<(strong|b|em|i|u|s|strike|del|blockquote|ul|ol|li)\b/i.test(html)) {
    return sanitizeRichHtml(html);
  }
  return (chapter.content || '').trim();
}

export function parseSheetContentForEditor(rawContent: string): {
  content: string;
  contentHtml: string;
} {
  const raw = rawContent || '';
  const hasHtmlTags = /<(p|br|strong|b|em|i|u|s|blockquote|hr|ul|ol|li)\b/i.test(raw);
  if (hasHtmlTags) {
    const contentHtml = sanitizeRichHtml(raw);
    const content = htmlToPlainText(contentHtml);
    return { content, contentHtml };
  }
  return {
    content: raw,
    contentHtml: plainTextToHtml(raw),
  };
}

export function getChapterSyncState(chapter: Chapter): ChapterSyncState {
  if (!chapter.remoteChapterId) return 'local';
  if (chapter.lastSyncedAt && chapter.updatedAt) {
    const updatedMs = new Date(chapter.updatedAt).getTime();
    const syncedMs = new Date(chapter.lastSyncedAt).getTime();
    if (Number.isFinite(updatedMs) && Number.isFinite(syncedMs) && updatedMs > syncedMs + 1000) {
      return 'unsynced';
    }
  }
  return chapter.remoteStatus || 'draft';
}

export function buildStoryBibleFromRemote(
  remoteNovel: RemoteNovel,
  remoteChapters: RemoteChapter[]
): StoryBibleData {
  const now = new Date().toISOString();
  const projectId = `sheet-${remoteNovel.id}`;
  const primaryGenre = remoteNovel.genres[0] || 'Fiction';
  const base = createBlankStoryBibleData(projectId, remoteNovel.title, primaryGenre);

  const chapters: Chapter[] = [...remoteChapters]
    .sort((a, b) => a.number - b.number)
    .map((rc) => {
      const parsed = parseSheetContentForEditor(rc.content);
      const wordCount = countWords(parsed.content) || rc.wordCount || 0;
      return {
        id: generateId('chap'),
        projectId,
        chapterNumber: rc.number,
        title: rc.title,
        status:
          rc.status === 'published'
            ? 'final'
            : rc.status === 'archived'
            ? 'revised'
            : 'drafting',
        mainCharacterIds: [],
        summary: '',
        purpose: '',
        chronologicalEvents: [],
        characterDevelopment: [],
        infoRevealed: [],
        infoHidden: [],
        foreshadowingIds: [],
        consequences: [],
        cliffhanger: '',
        content: parsed.content,
        contentHtml: parsed.contentHtml,
        authorNotes: '',
        wordCount,
        order: rc.number,
        remoteChapterId: rc.id,
        remoteStatus: rc.status,
        lastSyncedAt: now,
        createdAt: rc.createdAt || now,
        updatedAt: now,
      };
    });

  const totalWords = chapters.reduce((acc, c) => acc + (c.wordCount || 0), 0);

  return {
    ...base,
    project: {
      ...base.project,
      title: remoteNovel.title,
      genre: primaryGenre,
      genres: remoteNovel.genres,
      author: remoteNovel.author,
      coverUrl: remoteNovel.coverUrl,
      synopsis: remoteNovel.synopsis,
      premise: remoteNovel.synopsis,
      isPublishedOnSite: remoteNovel.isPublished,
      remoteNovelId: remoteNovel.id,
      remoteSlug: remoteNovel.slug,
      lastSyncedAt: now,
      currentWordCount: totalWords,
      status: remoteNovel.isPublished ? 'writing' : 'planning',
      createdAt: remoteNovel.createdAt || now,
      updatedAt: now,
    },
    chapters,
  };
}
