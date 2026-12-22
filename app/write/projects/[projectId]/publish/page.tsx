'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import {
  fetchRemoteChapters,
  fetchRemoteNovels,
  getChapterSyncState,
  getReaderBaseUrl,
  getSheetsStatus,
  parseSheetContentForEditor,
  prepareChapterContentForSheet,
  saveRemoteChapter,
  saveRemoteNovel,
} from '@/lib/sheets/client';
import type {
  RemoteChapterListItem,
  RemoteChapterStatus,
  RemoteNovel,
  SheetsStatusResponse,
} from '@/lib/sheets/types';
import { countWords } from '@/lib/storage/localStorage';
import { SheetSyncBadge } from '@/components/sheets/SheetSyncBadge';
import { SelectMenu } from '@/components/ui/SelectMenu';
import {
  CloudUpload,
  CloudDownload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Link2,
  Unlink,
  RefreshCw,
  BookOpen,
} from 'lucide-react';

export default function PublishPage() {
  const {
    data,
    projectId,
    markProjectSynced,
    markChapterSynced,
    mergePulledChapters,
    showToast,
  } = useProject();
  const { project, chapters } = data;

  const [statusInfo, setStatusInfo] = useState<SheetsStatusResponse | null>(null);
  const [remoteNovels, setRemoteNovels] = useState<RemoteNovel[]>([]);
  const [remoteChapters, setRemoteChapters] = useState<RemoteChapterListItem[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [selectedLinkId, setSelectedLinkId] = useState('');

  // Publishing form state
  const [title, setTitle] = useState(project.title || '');
  const [author, setAuthor] = useState(project.author || '');
  const [coverUrl, setCoverUrl] = useState(project.coverUrl || '');
  const [genresText, setGenresText] = useState(
    project.genres && project.genres.length > 0
      ? project.genres.join(', ')
      : project.genre || ''
  );
  const [synopsis, setSynopsis] = useState(
    project.synopsis || project.premise || project.elevatorPitch || ''
  );
  const [isPublishedOnSite, setIsPublishedOnSite] = useState(
    Boolean(project.isPublishedOnSite)
  );
  const [coverBroken, setCoverBroken] = useState(false);

  // Busy states
  const [savingNovel, setSavingNovel] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [pushingAll, setPushingAll] = useState(false);
  const [pushingProgress, setPushingProgress] = useState('');
  const [busyChapterId, setBusyChapterId] = useState<string | null>(null);

  // Keep form in sync when switching projects
  const [syncedProjectId, setSyncedProjectId] = useState(project.id);
  if (syncedProjectId !== project.id) {
    setSyncedProjectId(project.id);
    setTitle(project.title || '');
    setAuthor(project.author || '');
    setCoverUrl(project.coverUrl || '');
    setGenresText(
      project.genres && project.genres.length > 0
        ? project.genres.join(', ')
        : project.genre || ''
    );
    setSynopsis(project.synopsis || project.premise || project.elevatorPitch || '');
    setIsPublishedOnSite(Boolean(project.isPublishedOnSite));
    setCoverBroken(false);
  }

  const loadRemoteState = async (remoteNovelId?: string) => {
    setLoadingInit(true);
    try {
      const status = await getSheetsStatus();
      setStatusInfo(status);
      if (status.connected) {
        const novels = await fetchRemoteNovels();
        setRemoteNovels(novels);
        const targetId = remoteNovelId ?? project.remoteNovelId;
        if (targetId) {
          const chs = await fetchRemoteChapters(targetId, false);
          setRemoteChapters(chs);
        } else {
          setRemoteChapters([]);
        }
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to connect to Google Sheets',
        'error'
      );
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const status = await getSheetsStatus();
        if (cancelled) return;
        setStatusInfo(status);
        if (status.connected) {
          const novels = await fetchRemoteNovels();
          if (cancelled) return;
          setRemoteNovels(novels);
          if (project.remoteNovelId) {
            const chs = await fetchRemoteChapters(project.remoteNovelId, false);
            if (!cancelled) setRemoteChapters(chs);
          } else {
            setRemoteChapters([]);
          }
        }
      } catch (err) {
        if (!cancelled) {
          showToast(
            err instanceof Error ? err.message : 'Failed to connect to Google Sheets',
            'error'
          );
        }
      } finally {
        if (!cancelled) setLoadingInit(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id, project.remoteNovelId]);

  const sortedChapters = useMemo(
    () =>
      [...chapters].sort(
        (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
      ),
    [chapters]
  );

  const remoteOnlyChapters = useMemo(() => {
    if (!project.remoteNovelId || remoteChapters.length === 0) return [];
    return remoteChapters.filter(
      (rc) =>
        !chapters.some(
          (lc) => lc.remoteChapterId === rc.id || lc.chapterNumber === rc.number
        )
    );
  }, [project.remoteNovelId, remoteChapters, chapters]);

  const syncCounts = useMemo(() => {
    let published = 0;
    let draft = 0;
    let unsynced = 0;
    let local = 0;
    for (const ch of chapters) {
      const st = getChapterSyncState(ch);
      if (st === 'published') published++;
      else if (st === 'draft') draft++;
      else if (st === 'unsynced') unsynced++;
      else local++;
    }
    return { published, draft, unsynced, local };
  }, [chapters]);

  const readerUrl = statusInfo?.readerUrl || getReaderBaseUrl();

  const handleSaveNovelToSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Novel title is required', 'error');
      return;
    }
    const genres = genresText
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);

    setSavingNovel(true);
    try {
      const saved = await saveRemoteNovel({
        id: project.remoteNovelId,
        title: title.trim(),
        author: author.trim() || 'Unknown Author',
        synopsis: synopsis.trim(),
        coverUrl: coverUrl.trim(),
        genres: genres.length > 0 ? genres : [project.genre || 'Fiction'],
        isPublished: isPublishedOnSite,
      });

      markProjectSynced({
        title: saved.title,
        author: saved.author,
        coverUrl: saved.coverUrl,
        synopsis: saved.synopsis,
        genres: saved.genres,
        genre: saved.genres[0] || project.genre,
        isPublishedOnSite: saved.isPublished,
        remoteNovelId: saved.id,
        remoteSlug: saved.slug,
        lastSyncedAt: new Date().toISOString(),
      });

      showToast(
        project.remoteNovelId
          ? 'Updated novel in Google Sheet'
          : 'Created novel in Google Sheet'
      );
      await loadRemoteState(saved.id);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save novel to Google Sheet',
        'error'
      );
    } finally {
      setSavingNovel(false);
    }
  };

  const handleLinkExisting = async (pullChapters: boolean) => {
    const target = remoteNovels.find((n) => n.id === selectedLinkId);
    if (!target) return;

    const now = new Date().toISOString();
    markProjectSynced({
      author: target.author,
      coverUrl: target.coverUrl,
      synopsis: target.synopsis,
      genres: target.genres,
      isPublishedOnSite: target.isPublished,
      remoteNovelId: target.id,
      remoteSlug: target.slug,
      lastSyncedAt: now,
    });

    if (pullChapters) {
      await handlePullChapters(target.id);
    } else {
      showToast(`Linked to "${target.title}"`);
      await loadRemoteState(target.id);
    }
  };

  const handleUnlink = () => {
    markProjectSynced({
      remoteNovelId: undefined,
      remoteSlug: undefined,
      isPublishedOnSite: false,
      lastSyncedAt: undefined,
    });
    setRemoteChapters([]);
    showToast('Unlinked from Google Sheet (Sheet rows were not deleted)', 'info');
  };

  const handlePullChapters = async (targetRemoteId?: string) => {
    const novelId = targetRemoteId || project.remoteNovelId;
    if (!novelId) return;
    setPulling(true);
    try {
      const fullRemote = await fetchRemoteChapters(novelId, true);
      const mapped = fullRemote.map((rc) => {
        const parsed = parseSheetContentForEditor(rc.content);
        return {
          remoteChapterId: rc.id,
          number: rc.number,
          title: rc.title,
          content: parsed.content,
          contentHtml: parsed.contentHtml,
          wordCount: countWords(parsed.content) || rc.wordCount,
          status: rc.status,
          createdAt: rc.createdAt,
          publishedAt: rc.publishedAt,
        };
      });
      mergePulledChapters(mapped);
      const listOnly = fullRemote.map((rc) => ({
        id: rc.id,
        novelId: rc.novelId,
        number: rc.number,
        title: rc.title,
        wordCount: rc.wordCount,
        status: rc.status,
        createdAt: rc.createdAt,
        publishedAt: rc.publishedAt,
      }));
      setRemoteChapters(listOnly);
      showToast(`Pulled ${mapped.length} chapters from Google Sheet`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to pull chapters',
        'error'
      );
    } finally {
      setPulling(false);
    }
  };

  const handlePushSingleChapter = async (
    chId: string,
    targetStatus: RemoteChapterStatus
  ) => {
    if (!project.remoteNovelId) {
      showToast('Link or create the novel in Google Sheet first', 'error');
      return;
    }
    const ch = chapters.find((c) => c.id === chId);
    if (!ch) return;

    setBusyChapterId(ch.id);
    try {
      const contentPayload = prepareChapterContentForSheet(ch);
      const saved = await saveRemoteChapter({
        id: ch.remoteChapterId,
        novelId: project.remoteNovelId,
        number: ch.chapterNumber,
        title: ch.title,
        content: contentPayload,
        status: targetStatus,
        novelSlug: project.remoteSlug,
      });

      markChapterSynced(ch.id, {
        remoteChapterId: saved.id,
        remoteStatus: saved.status,
        lastSyncedAt: new Date().toISOString(),
      });

      showToast(
        targetStatus === 'published'
          ? `Published Chapter ${ch.chapterNumber} to Hook-Novel`
          : `Saved Chapter ${ch.chapterNumber} as Sheet draft`
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to sync chapter',
        'error'
      );
    } finally {
      setBusyChapterId(null);
    }
  };

  const handlePushAllUnsynced = async () => {
    if (!project.remoteNovelId) return;
    const targets = sortedChapters.filter((ch) => {
      const state = getChapterSyncState(ch);
      return state === 'local' || state === 'unsynced';
    });

    if (targets.length === 0) {
      showToast('All chapters are already synced', 'info');
      return;
    }

    setPushingAll(true);
    let syncedCount = 0;
    try {
      for (const ch of targets) {
        syncedCount++;
        setPushingProgress(`${syncedCount}/${targets.length}`);
        const targetStatus: RemoteChapterStatus = ch.remoteStatus || 'draft';
        const saved = await saveRemoteChapter({
          id: ch.remoteChapterId,
          novelId: project.remoteNovelId,
          number: ch.chapterNumber,
          title: ch.title,
          content: prepareChapterContentForSheet(ch),
          status: targetStatus,
          novelSlug: project.remoteSlug,
        });
        markChapterSynced(ch.id, {
          remoteChapterId: saved.id,
          remoteStatus: saved.status,
          lastSyncedAt: new Date().toISOString(),
        });
      }
      showToast(`Synced ${syncedCount} chapters to Google Sheet`);
      await loadRemoteState(project.remoteNovelId);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Batch sync interrupted',
        'error'
      );
    } finally {
      setPushingAll(false);
      setPushingProgress('');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5"
            style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
          >
            <CloudUpload className="w-6 h-6 text-[var(--accent)]" />
            Publish to Hook-Novel
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            Sync novel metadata and chapters to your shared Google Sheets backend.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {loadingInit ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Checking Sheet...
            </span>
          ) : statusInfo?.connected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--status-done)]/30 text-xs font-medium text-[var(--status-done)]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Google Sheet Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--status-danger-soft)] border border-[var(--status-danger)]/30 text-xs font-medium text-[var(--status-danger)]">
              <AlertCircle className="w-3.5 h-3.5" />
              {statusInfo?.error || 'Not Connected'}
            </span>
          )}

          <a
            href={
              project.remoteSlug
                ? `${readerUrl}/novels/${project.remoteSlug}`
                : readerUrl || '/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-primary)] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{project.remoteSlug ? 'View Novel on Hook-Novel' : 'Open Reader Site'}</span>
          </a>
        </div>
      </div>

      {/* Local Story Bible Notice */}
      <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] flex items-center justify-between gap-3">
        <span>
          Your <strong className="text-[var(--ink-primary)]">Story Bible</strong> (characters,
          arcs, worldbuilding, powers, mysteries, notes) remains strictly in browser localStorage.
          Only reader-facing novel details and chapter prose sync to Google Sheets.
        </span>
      </div>

      {/* Link Existing Novel Strip (only when unlinked) */}
      {!project.remoteNovelId && statusInfo?.connected && remoteNovels.length > 0 && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
              Link to an Existing Google Sheet Novel
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            If this novel already exists on Hook-Novel, link it here instead of creating a duplicate.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1">
              <SelectMenu
                value={selectedLinkId}
                options={[
                  { value: '', label: 'Select a novel from Google Sheet...' },
                  ...remoteNovels.map((n) => ({
                    value: n.id,
                    label: `${n.title} (${n.chapterCount} ch · ${n.isPublished ? 'Published' : 'Draft'})`,
                  })),
                ]}
                onChange={setSelectedLinkId}
                className="w-full"
              />
            </div>
            <button
              type="button"
              disabled={!selectedLinkId || pulling}
              onClick={() => handleLinkExisting(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <CloudDownload className="w-3.5 h-3.5" />
              <span>Link & Pull Chapters</span>
            </button>
            <button
              type="button"
              disabled={!selectedLinkId || pulling}
              onClick={() => handleLinkExisting(false)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
            >
              <span>Link Only</span>
            </button>
          </div>
        </div>
      )}

      {/* Section 1: Novel Publishing Metadata */}
      <form
        onSubmit={handleSaveNovelToSheet}
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Reader Listing Metadata
            </h2>
            {project.remoteNovelId ? (
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 font-mono">
                Sheet ID: {project.remoteNovelId} · Slug: {project.remoteSlug}
              </p>
            ) : (
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                Fill out these reader-facing details and create the novel in Google Sheets.
              </p>
            )}
          </div>

          {project.remoteNovelId && (
            <button
              type="button"
              onClick={handleUnlink}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] text-[var(--ink-muted)] hover:text-[var(--status-danger)] hover:border-[var(--status-danger)]/40 cursor-pointer"
            >
              <Unlink className="w-3 h-3" />
              <span>Unlink Sheet</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_140px] gap-5">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Pen name or author"
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => {
                    setCoverUrl(e.target.value);
                    setCoverBroken(false);
                  }}
                  placeholder="https://drive.google.com/... or https://..."
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Genres (comma separated)
                </label>
                <input
                  type="text"
                  value={genresText}
                  onChange={(e) => setGenresText(e.target.value)}
                  placeholder="Fantasy, LitRPG, Mystery"
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Reader Synopsis
                </label>
                {(project.premise || project.elevatorPitch) && (
                  <button
                    type="button"
                    onClick={() =>
                      setSynopsis(project.premise || project.elevatorPitch || '')
                    }
                    className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Copy from Story Bible premise
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Blurb shown to readers on Hook-Novel..."
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
              />
            </div>
          </div>

          {/* Cover Preview */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[var(--ink-secondary)]">
              Cover Preview
            </span>
            <div className="aspect-[3/4] w-full max-w-[140px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden flex items-center justify-center">
              {coverUrl && !coverBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverUrl}
                  alt={title || 'Cover preview'}
                  onError={() => setCoverBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-3 text-center space-y-1.5">
                  <BookOpen className="w-5 h-5 text-[var(--ink-muted)] mx-auto" />
                  <p className="text-[10px] text-[var(--ink-muted)] leading-snug line-clamp-2">
                    {title || 'No cover'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={isPublishedOnSite}
              onChange={(e) => setIsPublishedOnSite(e.target.checked)}
              className="w-4 h-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            <span>Visible on Hook-Novel (Published)</span>
          </label>

          <button
            type="submit"
            disabled={savingNovel || !statusInfo?.connected}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {savingNovel ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CloudUpload className="w-3.5 h-3.5" />
            )}
            <span>
              {savingNovel
                ? 'Saving...'
                : project.remoteNovelId
                ? 'Update Novel in Sheet'
                : 'Create Novel in Google Sheet'}
            </span>
          </button>
        </div>
      </form>

      {/* Section 2: Chapters Sync Manager */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Chapter Sync Manager
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
              {syncCounts.published} published · {syncCounts.draft} sheet draft ·{' '}
              {syncCounts.unsynced} unsynced · {syncCounts.local} local only
            </p>
          </div>

          {project.remoteNovelId && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={pulling || pushingAll}
                onClick={() => handlePullChapters()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
              >
                {pulling ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CloudDownload className="w-3.5 h-3.5" />
                )}
                <span>{pulling ? 'Pulling...' : 'Pull from Sheet'}</span>
              </button>

              <button
                type="button"
                disabled={pushingAll || pulling}
                onClick={handlePushAllUnsynced}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {pushingAll ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>
                  {pushingAll ? `Syncing ${pushingProgress}...` : 'Push All Unsynced'}
                </span>
              </button>
            </div>
          )}
        </div>

        {remoteOnlyChapters.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--accent)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink-primary)]">
                {remoteOnlyChapters.length} chapter
                {remoteOnlyChapters.length === 1 ? '' : 's'}
              </strong>{' '}
              found in Google Sheet that are not in your local workspace yet.
            </div>
            <button
              type="button"
              disabled={pulling}
              onClick={() => handlePullChapters()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold cursor-pointer shrink-0"
            >
              <CloudDownload className="w-3.5 h-3.5" />
              <span>Pull into Local</span>
            </button>
          </div>
        )}

        {sortedChapters.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--ink-muted)] border border-dashed border-[var(--border-subtle)] rounded-xl">
            No local chapters yet. Create a chapter in{' '}
            <Link href={`/write/projects/${projectId}/chapters`} className="text-[var(--accent)] underline">
              Chapters
            </Link>{' '}
            or pull existing ones from Google Sheets.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--bg-canvas)]">
            {sortedChapters.map((ch) => {
              const syncState = getChapterSyncState(ch);
              const isBusy = busyChapterId === ch.id || pushingAll;

              return (
                <div
                  key={ch.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                        Ch. {ch.chapterNumber}
                      </span>
                      <Link
                        href={`/write/projects/${projectId}/chapters/${ch.id}`}
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)] truncate"
                      >
                        {ch.title}
                      </Link>
                      <SheetSyncBadge chapter={ch} />
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                      {(ch.wordCount || 0).toLocaleString()} words · Local status: {ch.status}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {project.remoteNovelId ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePushSingleChapter(ch.id, 'draft')}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
                        >
                          {syncState === 'published' ? 'Unpublish' : 'Save Draft'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePushSingleChapter(ch.id, 'published')}
                          className="px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          {busyChapterId === ch.id
                            ? 'Syncing...'
                            : syncState === 'published'
                            ? 'Republish'
                            : 'Publish'}
                        </button>
                        {ch.remoteChapterId && project.remoteSlug && (
                          <a
                            href={`${readerUrl}/novels/${project.remoteSlug}/${ch.chapterNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-elevated)]"
                            title="View on Hook-Novel"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] text-[var(--ink-muted)] italic">
                        Create or link novel above to sync
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
