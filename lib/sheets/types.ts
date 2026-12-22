import type { RemoteChapterStatus } from '@/types/novel';

export type { RemoteChapterStatus };

export interface RemoteNovel {
  id: string;
  slug: string;
  title: string;
  author: string;
  synopsis: string;
  coverUrl: string;
  genres: string[];
  chapterCount: number;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
}

export interface RemoteChapter {
  id: string;
  novelId: string;
  number: number;
  title: string;
  content: string;
  wordCount: number;
  status: RemoteChapterStatus;
  createdAt: string;
  publishedAt: string | null;
}

export interface RemoteChapterListItem {
  id: string;
  novelId: string;
  number: number;
  title: string;
  wordCount: number;
  status: RemoteChapterStatus;
  createdAt: string;
  publishedAt: string | null;
}

export interface SheetsDashboardStats {
  novelCount: number;
  publishedChapters: number;
  draftChapters: number;
  totalWordCount: number;
}

export interface SheetsStatusResponse {
  configured: boolean;
  connected: boolean;
  readerUrl: string;
  stats: SheetsDashboardStats | null;
  error?: string;
}

export type ChapterSyncState = 'local' | 'unsynced' | 'draft' | 'published' | 'archived';

export interface GasApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
