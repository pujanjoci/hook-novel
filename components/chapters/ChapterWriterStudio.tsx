'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { countWords } from '@/lib/storage/localStorage';
import { exportChapterFile } from '@/lib/export/manuscript';
import {
  deleteRemoteChapter,
  fetchRemoteChapterById,
  getChapterSyncState,
  getReaderBaseUrl,
  parseSheetContentForEditor,
  prepareChapterContentForSheet,
  saveRemoteChapter,
} from '@/lib/sheets/client';
import { SheetSyncBadge } from '@/components/sheets/SheetSyncBadge';
import { SelectMenu } from '@/components/ui/SelectMenu';
import { ChapterOutlinePanel } from './ChapterOutlinePanel';
import { ChapterReferenceDrawer } from './ChapterReferenceDrawer';
import { RichProseEditor } from './RichProseEditor';
import {
  ArrowLeft,
  PanelLeft,
  PanelRight,
  PenLine,
  ListTree,
  Type,
  Download,
  Maximize2,
  Minimize2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Copy,
  CloudUpload,
  CloudDownload,
  ExternalLink,
  Loader2,
} from 'lucide-react';

interface ChapterWriterStudioProps {
  chapterId: string;
  initialTab?: 'write' | 'outline';
}

export function ChapterWriterStudio({
  chapterId,
  initialTab = 'write',
}: ChapterWriterStudioProps) {
  const router = useRouter();
  const {
    data,
    projectId,
    editorPrefs,
    updateEditorPrefs,
    createChapter,
    updateChapter,
    deleteChapter,
    markChapterSynced,
    mergePulledChapters,
    showToast,
  } = useProject();

  const { chapters, arcs, characters, locations, project } = data;
  const chapter = chapters.find((c) => c.id === chapterId);

  const [activeTab, setActiveTab] = useState<'write' | 'outline'>(initialTab);
  const [showChapterNav, setShowChapterNav] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [showTypographyMenu, setShowTypographyMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showPublishMenu, setShowPublishMenu] = useState(false);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [deleteRemoteToo, setDeleteRemoteToo] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const typographyMenuRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const publishMenuRef = useRef<HTMLDivElement>(null);
  const [sessionBaseline, setSessionBaseline] = useState<{ chapterId: string; words: number }>(() => ({
    chapterId,
    words: countWords(chapter?.content),
  }));

  if (chapter && sessionBaseline.chapterId !== chapter.id) {
    setSessionBaseline({
      chapterId: chapter.id,
      words: countWords(chapter.content),
    });
  }

  const sortedChapters = useMemo(
    () =>
      [...chapters].sort(
        (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
      ),
    [chapters]
  );

  const currentIdx = sortedChapters.findIndex((c) => c.id === chapterId);
  const prevChapter = currentIdx > 0 ? sortedChapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < sortedChapters.length - 1
      ? sortedChapters[currentIdx + 1]
      : null;

  // Close typography / export / publish popovers on outside click
  useEffect(() => {
    if (!showTypographyMenu && !showExportMenu && !showPublishMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        showTypographyMenu &&
        typographyMenuRef.current &&
        !typographyMenuRef.current.contains(target)
      ) {
        setShowTypographyMenu(false);
      }
      if (
        showExportMenu &&
        exportMenuRef.current &&
        !exportMenuRef.current.contains(target)
      ) {
        setShowExportMenu(false);
      }
      if (
        showPublishMenu &&
        publishMenuRef.current &&
        !publishMenuRef.current.contains(target)
      ) {
        setShowPublishMenu(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showTypographyMenu, showExportMenu, showPublishMenu]);

  // Escape key exits focus mode or closes popovers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showTypographyMenu || showExportMenu || showPublishMenu) {
          setShowTypographyMenu(false);
          setShowExportMenu(false);
          setShowPublishMenu(false);
          return;
        }
        if (editorPrefs.focusMode) {
          updateEditorPrefs({ focusMode: false });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editorPrefs.focusMode, updateEditorPrefs, showTypographyMenu, showExportMenu, showPublishMenu]);

  if (!chapter) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-4">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">Chapter not found</h2>
        <p className="text-xs text-[var(--ink-muted)]">
          This chapter may have been deleted or belongs to another novel.
        </p>
        <Link
          href={`/write/projects/${projectId}/chapters`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Chapters
        </Link>
      </div>
    );
  }

  const prose = chapter.content || '';
  const wordCount = countWords(prose);
  const charCount = prose.length;
  const paragraphCount = prose.trim()
    ? prose.trim().split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
    : 0;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 250));
  const sessionDelta =
    sessionBaseline.chapterId === chapter.id
      ? Math.max(0, wordCount - sessionBaseline.words)
      : 0;

  const measureClass =
    editorPrefs.lineWidth === 'narrow'
      ? 'max-w-[58ch]'
      : editorPrefs.lineWidth === 'wide'
      ? 'max-w-[82ch]'
      : 'max-w-[68ch]';

  const handleCreateNextChapter = () => {
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.chapterNumber || 0)) + 1
        : 1;
    const created = createChapter({
      chapterNumber: nextNum,
      title: `Chapter ${nextNum}`,
      status: 'drafting',
      arcId: chapter.arcId || data.arcs[0]?.id,
      povCharacterId: chapter.povCharacterId,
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
      content: '',
      wordCount: 0,
      order: nextNum,
    });
    router.push(`/write/projects/${projectId}/chapters/${created.id}`);
  };

  const handleCopyProse = async () => {
    try {
      await navigator.clipboard.writeText(prose);
      showToast('Chapter text copied to clipboard');
    } catch {
      showToast('Unable to copy to clipboard', 'error');
    }
    setShowExportMenu(false);
  };

  const syncState = getChapterSyncState(chapter);
  const readerUrl = getReaderBaseUrl();

  const handleSyncToSheet = async (targetStatus: 'draft' | 'published') => {
    if (!project.remoteNovelId) {
      showToast('Link this novel to Google Sheets first', 'error');
      return;
    }
    setIsSyncingSheet(true);
    try {
      const saved = await saveRemoteChapter({
        id: chapter.remoteChapterId,
        novelId: project.remoteNovelId,
        number: chapter.chapterNumber,
        title: chapter.title,
        content: prepareChapterContentForSheet(chapter),
        status: targetStatus,
        novelSlug: project.remoteSlug,
      });
      markChapterSynced(chapter.id, {
        remoteChapterId: saved.id,
        remoteStatus: saved.status,
        lastSyncedAt: new Date().toISOString(),
      });
      showToast(
        targetStatus === 'published'
          ? `Published Chapter ${chapter.chapterNumber} to Hook-Novel`
          : `Saved Chapter ${chapter.chapterNumber} as Sheet draft`
      );
      setShowPublishMenu(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to sync chapter to Google Sheet',
        'error'
      );
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handlePullFromSheet = async () => {
    if (!chapter.remoteChapterId) return;
    setIsSyncingSheet(true);
    try {
      const rc = await fetchRemoteChapterById(chapter.remoteChapterId);
      const parsed = parseSheetContentForEditor(rc.content);
      mergePulledChapters([
        {
          remoteChapterId: rc.id,
          number: rc.number,
          title: rc.title,
          content: parsed.content,
          contentHtml: parsed.contentHtml,
          wordCount: countWords(parsed.content) || rc.wordCount,
          status: rc.status,
          createdAt: rc.createdAt,
          publishedAt: rc.publishedAt,
        },
      ]);
      showToast(`Pulled latest Chapter ${rc.number} from Google Sheet`);
      setShowPublishMenu(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to pull chapter from Google Sheet',
        'error'
      );
    } finally {
      setIsSyncingSheet(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] overflow-hidden">
      {/* Studio Toolbar (hidden in Focus Mode) */}
      {!editorPrefs.focusMode ? (
        <div className="h-12 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Link
              href={`/write/projects/${projectId}/chapters`}
              className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              title="Back to Chapters"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setShowChapterNav((prev) => !prev)}
              className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer hidden sm:flex items-center gap-1.5 ${
                showChapterNav
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
              title="Toggle Chapter List"
            >
              <PanelLeft className="w-3.5 h-3.5" />
            </button>

            {/* Write / Outline Segmented Toggle */}
            <div className="flex items-center p-0.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setActiveTab('write')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === 'write'
                    ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('outline')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === 'outline'
                    ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                <span>Outline</span>
              </button>
            </div>
          </div>

          {/* Right Toolbar Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <SelectMenu
              value={chapter.status}
              options={[
                { value: 'idea', label: 'Idea' },
                { value: 'planned', label: 'Planned' },
                { value: 'drafting', label: 'Drafting' },
                { value: 'drafted', label: 'Drafted' },
                { value: 'revised', label: 'Revised' },
                { value: 'final', label: 'Final' },
              ]}
              onChange={(val) =>
                updateChapter(chapter.id, { status: val as typeof chapter.status })
              }
              ariaLabel="Chapter Status"
              align="right"
            />

            {/* Typography Menu */}
            <div ref={typographyMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowTypographyMenu((prev) => !prev);
                  setShowExportMenu(false);
                }}
                className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                title="Typography & Width"
              >
                <Type className="w-4 h-4" />
              </button>

              {showTypographyMenu && (
                <div className="absolute right-0 mt-1.5 w-60 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-3.5 z-50 space-y-3 text-xs">
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1.5">
                      Font
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['serif', 'sans'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => updateEditorPrefs({ fontFamily: f })}
                          className={`py-1.5 rounded-lg border capitalize cursor-pointer ${
                            editorPrefs.fontFamily === f
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                              : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {f === 'serif' ? 'Newsreader' : 'Geist Sans'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1.5">
                      Text Size
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {[16, 18, 20, 22].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateEditorPrefs({ fontSize: sz })}
                          className={`py-1 rounded-md border font-mono tabular-nums cursor-pointer ${
                            editorPrefs.fontSize === sz
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                              : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1.5">
                      Page Width
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['narrow', 'standard', 'wide'] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => updateEditorPrefs({ lineWidth: w })}
                          className={`py-1 rounded-md border capitalize cursor-pointer ${
                            editorPrefs.lineWidth === w
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                              : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Reference Drawer Toggle */}
            <button
              type="button"
              onClick={() => setShowReference((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer hidden md:flex items-center gap-1.5 text-xs ${
                showReference
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
              title="Toggle Story Reference"
            >
              <PanelRight className="w-4 h-4" />
            </button>

            {/* Export Menu */}
            <div ref={exportMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowExportMenu((prev) => !prev);
                  setShowTypographyMenu(false);
                }}
                className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                title="Export Chapter"
              >
                <Download className="w-4 h-4" />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 mt-1.5 w-48 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl py-1 z-50 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      exportChapterFile(project.title, chapter, 'md');
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    Download Markdown (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportChapterFile(project.title, chapter, 'txt');
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    Download Plain Text (.txt)
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyProse}
                    className="w-full text-left px-3 py-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy chapter text
                  </button>
                </div>
              )}
            </div>

            {/* Publish / Google Sheets Sync Menu */}
            <div ref={publishMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowPublishMenu((prev) => !prev);
                  setShowExportMenu(false);
                  setShowTypographyMenu(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                title="Publish & Google Sheets Sync"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    syncState === 'published'
                      ? 'bg-[var(--status-done)]'
                      : syncState === 'unsynced' || syncState === 'draft'
                      ? 'bg-[var(--status-drafting)]'
                      : 'bg-[var(--ink-muted)]'
                  }`}
                />
                <span className="hidden sm:inline">
                  {syncState === 'published'
                    ? 'Published'
                    : syncState === 'unsynced'
                    ? 'Sync'
                    : 'Publish'}
                </span>
                <CloudUpload className="w-3.5 h-3.5 text-[var(--accent)] sm:hidden" />
              </button>

              {showPublishMenu && (
                <div className="absolute right-0 mt-1.5 w-64 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-3 z-50 text-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      Google Sheets Sync
                    </span>
                    <SheetSyncBadge chapter={chapter} compact />
                  </div>

                  {!project.remoteNovelId ? (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                        Link this novel to Google Sheets before publishing chapters to Hook-Novel.
                      </p>
                      <Link
                        href={`/write/projects/${projectId}/publish`}
                        onClick={() => setShowPublishMenu(false)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>Open Publish Studio</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {chapter.lastSyncedAt && (
                        <p className="text-[10px] text-[var(--ink-muted)]">
                          Last synced: {new Date(chapter.lastSyncedAt).toLocaleString()}
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={isSyncingSheet}
                        onClick={() => handleSyncToSheet('published')}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {isSyncingSheet ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CloudUpload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {syncState === 'published'
                            ? 'Republish to Hook-Novel'
                            : 'Publish to Reader Site'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isSyncingSheet}
                        onClick={() => handleSyncToSheet('draft')}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
                      >
                        <span>
                          {syncState === 'published'
                            ? 'Unpublish (Back to Draft)'
                            : 'Save Draft to Sheet'}
                        </span>
                      </button>

                      {chapter.remoteChapterId && (
                        <button
                          type="button"
                          disabled={isSyncingSheet}
                          onClick={handlePullFromSheet}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
                        >
                          <CloudDownload className="w-3.5 h-3.5" />
                          <span>Pull Latest from Sheet</span>
                        </button>
                      )}

                      {chapter.remoteChapterId && project.remoteSlug && (
                        <a
                          href={`${readerUrl}/novels/${project.remoteSlug}/${chapter.chapterNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--accent-soft)] text-xs font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View on Hook-Novel</span>
                        </a>
                      )}

                      <Link
                        href={`/write/projects/${projectId}/publish`}
                        onClick={() => setShowPublishMenu(false)}
                        className="block text-center pt-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline"
                      >
                        Open Publish Studio
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Focus Mode */}
            <button
              type="button"
              onClick={() => updateEditorPrefs({ focusMode: true })}
              className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer hidden sm:flex"
              title="Focus Mode (Esc to exit)"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Delete */}
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors cursor-pointer"
              title="Delete Chapter"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Floating Focus Mode Exit Bar */
        <div className="h-10 shrink-0 px-4 flex items-center justify-between text-xs text-[var(--ink-muted)] border-b border-[var(--border-subtle)]/50">
          <span className="truncate">
            {project.title} · Ch. {chapter.chapterNumber}
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums">{wordCount.toLocaleString()} words</span>
            <button
              type="button"
              onClick={() => updateEditorPrefs({ focusMode: false })}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Minimize2 className="w-3 h-3" />
              <span>Exit focus</span>
            </button>
          </div>
        </div>
      )}

      {/* Workspace Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Chapter Navigator Strip */}
        {!editorPrefs.focusMode && showChapterNav && (
          <aside className="w-60 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] hidden sm:flex flex-col overflow-hidden">
            <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                Chapters ({sortedChapters.length})
              </span>
              <button
                type="button"
                onClick={handleCreateNextChapter}
                className="text-xs text-[var(--accent)] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {sortedChapters.map((ch) => {
                const active = ch.id === chapter.id;
                return (
                  <Link
                    key={ch.id}
                    href={`/write/projects/${projectId}/chapters/${ch.id}`}
                    className={`block px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {ch.chapterNumber}. {ch.title}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
                        {(ch.wordCount || 0).toLocaleString()}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </aside>
        )}

        {/* Main Editor or Outline */}
        <div className="flex-1 min-w-0 overflow-y-auto custom-scrollbar">
          {activeTab === 'outline' ? (
            <ChapterOutlinePanel chapter={chapter} />
          ) : (
            <div className={`mx-auto px-5 sm:px-10 py-8 sm:py-12 ${measureClass}`}>
              {/* Chapter Number & Inline Title */}
              <div className="mb-6 space-y-3">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <span className="font-mono font-semibold text-[var(--accent)] mr-1">
                    Chapter {chapter.chapterNumber}
                  </span>
                  <span>·</span>
                  <SelectMenu
                    value={chapter.arcId || ''}
                    options={[
                      { value: '', label: 'No arc' },
                      ...arcs.map((a) => ({
                        value: a.id,
                        label: `Arc ${a.arcNumber}: ${a.title}`,
                      })),
                    ]}
                    onChange={(val) => updateChapter(chapter.id, { arcId: val || undefined })}
                    variant="subtle"
                    ariaLabel="Chapter Arc"
                  />
                  <span>·</span>
                  <SelectMenu
                    value={chapter.povCharacterId || ''}
                    options={[
                      { value: '', label: 'No POV' },
                      ...characters.map((c) => ({ value: c.id, label: `POV: ${c.name}` })),
                    ]}
                    onChange={(val) =>
                      updateChapter(chapter.id, { povCharacterId: val || undefined })
                    }
                    variant="subtle"
                    ariaLabel="POV Character"
                  />
                  {locations.length > 0 && (
                    <>
                      <span>·</span>
                      <SelectMenu
                        value={chapter.locationId || ''}
                        options={[
                          { value: '', label: 'No location' },
                          ...locations.map((loc) => ({ value: loc.id, label: loc.name })),
                        ]}
                        onChange={(val) =>
                          updateChapter(chapter.id, { locationId: val || undefined })
                        }
                        variant="subtle"
                        ariaLabel="Setting Location"
                      />
                    </>
                  )}
                </div>

                <input
                  type="text"
                  value={chapter.title}
                  onChange={(e) => updateChapter(chapter.id, { title: e.target.value })}
                  placeholder="Chapter title..."
                  className="w-full bg-transparent border-0 p-0 text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                />

                {chapter.purpose && (
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed border-t border-[var(--border-subtle)] pt-3">
                    {chapter.purpose}
                  </p>
                )}
              </div>

              {/* Rich Prose Manuscript Canvas */}
              <RichProseEditor
                key={chapter.id}
                initialText={prose}
                initialHtml={chapter.contentHtml}
                fontClass={
                  editorPrefs.fontFamily === 'serif' ? 'manuscript-prose' : 'manuscript-sans'
                }
                fontSize={editorPrefs.fontSize}
                onChange={(nextText, nextHtml) =>
                  updateChapter(chapter.id, { content: nextText, contentHtml: nextHtml })
                }
              />
            </div>
          )}
        </div>

        {/* Right Reference Drawer */}
        {!editorPrefs.focusMode && showReference && activeTab === 'write' && (
          <ChapterReferenceDrawer
            chapter={chapter}
            onClose={() => setShowReference(false)}
            onSwitchToOutline={() => setActiveTab('outline')}
          />
        )}
      </div>

      {/* Bottom Writing Status Bar */}
      {!editorPrefs.focusMode && (
        <footer className="h-10 shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-5 flex items-center justify-between gap-3 text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-3 sm:gap-4 tabular-nums min-w-0 overflow-hidden">
            <span className="font-medium text-[var(--ink-secondary)]">
              {wordCount.toLocaleString()} words
            </span>
            <span className="hidden sm:inline">{charCount.toLocaleString()} chars</span>
            <span className="hidden md:inline">{paragraphCount} paragraphs</span>
            <span className="hidden md:inline">~{readingMinutes} min read</span>
            {sessionDelta > 0 && (
              <span className="text-[var(--status-done)] font-medium">
                +{sessionDelta.toLocaleString()} this session
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {prevChapter && (
              <Link
                href={`/write/projects/${projectId}/chapters/${prevChapter.id}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ch. {prevChapter.chapterNumber}</span>
              </Link>
            )}
            {nextChapter ? (
              <Link
                href={`/write/projects/${projectId}/chapters/${nextChapter.id}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <span className="hidden sm:inline">Ch. {nextChapter.chapterNumber}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleCreateNextChapter}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 font-medium cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Next chapter</span>
              </button>
            )}
          </div>
        </footer>
      )}

      {/* Delete Chapter Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete Chapter {chapter.chapterNumber}?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              This will permanently remove &ldquo;{chapter.title}&rdquo; ({wordCount.toLocaleString()}{' '}
              words) from local storage.
            </p>
            {chapter.remoteChapterId && (
              <label className="flex items-center gap-2 text-xs text-[var(--ink-primary)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={deleteRemoteToo}
                  onChange={(e) => setDeleteRemoteToo(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[var(--status-danger)]"
                />
                <span>Also delete this chapter from Google Sheet</span>
              </label>
            )}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteRemoteToo(false);
                }}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (deleteRemoteToo && chapter.remoteChapterId) {
                    try {
                      await deleteRemoteChapter(chapter.remoteChapterId);
                    } catch (err) {
                      showToast(
                        err instanceof Error ? err.message : 'Failed to delete from Google Sheet',
                        'error'
                      );
                    }
                  }
                  deleteChapter(chapter.id);
                  setShowDeleteModal(false);
                  setDeleteRemoteToo(false);
                  router.push(`/write/projects/${projectId}/chapters`);
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Delete Chapter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
