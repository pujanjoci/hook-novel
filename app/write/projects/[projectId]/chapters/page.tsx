'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { exportChapterFile, exportNovelFile } from '@/lib/export/manuscript';
import {
  deleteRemoteChapter,
  getChapterSyncState,
  prepareChapterContentForSheet,
  saveRemoteChapter,
} from '@/lib/sheets/client';
import { SheetSyncBadge } from '@/components/sheets/SheetSyncBadge';
import { SelectMenu } from '@/components/ui/SelectMenu';
import { ChapterStatus } from '@/types/novel';
import {
  FileText,
  Plus,
  Trash2,
  Search,
  ArrowUp,
  ArrowDown,
  PenLine,
  ListTree,
  Users,
  MapPin,
  Download,
  CloudUpload,
} from 'lucide-react';

export default function ChaptersPage() {
  const router = useRouter();
  const { data, projectId, createChapter, updateChapter, deleteChapter, markChapterSynced, showToast } = useProject();
  const { chapters, arcs, characters, locations, project } = data;

  const [searchQuery, setSearchQuery] = useState('');
  const [arcFilter, setArcFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArcId, setNewArcId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    chapterNumber: number;
    title: string;
    remoteChapterId?: string;
  } | null>(null);
  const [deleteRemoteToo, setDeleteRemoteToo] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const charMap = useMemo(() => new Map(characters.map((c) => [c.id, c.name])), [characters]);
  const arcMap = useMemo(
    () => new Map(arcs.map((a) => [a.id, `Arc ${a.arcNumber}: ${a.title}`])),
    [arcs]
  );
  const locMap = useMemo(() => new Map(locations.map((l) => [l.id, l.name])), [locations]);

  const sortedChapters = useMemo(() => {
    return [...chapters].sort(
      (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
    );
  }, [chapters]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return sortedChapters.filter((ch) => {
      const matchesSearch =
        !q ||
        ch.title.toLowerCase().includes(q) ||
        `chapter ${ch.chapterNumber}`.includes(q) ||
        ch.purpose?.toLowerCase().includes(q) ||
        ch.summary?.toLowerCase().includes(q) ||
        ch.content?.toLowerCase().includes(q);
      const matchesArc = arcFilter === 'all' || ch.arcId === arcFilter;
      const matchesStatus = statusFilter === 'all' || ch.status === statusFilter;
      return matchesSearch && matchesArc && matchesStatus;
    });
  }, [sortedChapters, searchQuery, arcFilter, statusFilter]);

  const handleMove = (chapterId: string, direction: 'up' | 'down') => {
    const index = sortedChapters.findIndex((c) => c.id === chapterId);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || targetIndex < 0 || targetIndex >= sortedChapters.length) return;

    const currentChap = sortedChapters[index];
    const swapChap = sortedChapters[targetIndex];
    const tempNum = currentChap.chapterNumber;

    updateChapter(currentChap.id, {
      chapterNumber: swapChap.chapterNumber,
      order: swapChap.chapterNumber,
    });
    updateChapter(swapChap.id, {
      chapterNumber: tempNum,
      order: tempNum,
    });
  };

  const totalWords = useMemo(
    () => chapters.reduce((acc, c) => acc + (c.wordCount || 0), 0),
    [chapters]
  );

  const openNewChapterModal = () => {
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.chapterNumber || 0)) + 1
        : 1;
    setNewTitle(`Chapter ${nextNum}`);
    setNewArcId(arcs[0]?.id || '');
    setShowNewModal(true);
  };

  const handleCreateAndWrite = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.chapterNumber || 0)) + 1
        : 1;
    const created = createChapter({
      chapterNumber: nextNum,
      title: newTitle.trim() || `Chapter ${nextNum}`,
      status: 'drafting',
      arcId: newArcId || undefined,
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
    setShowNewModal(false);
    router.push(`/write/projects/${projectId}/chapters/${created.id}`);
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5"
            style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
          >
            <FileText className="w-6 h-6 text-[var(--accent)]" />
            Chapters — {project.title}
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 tabular-nums">
            {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'} ·{' '}
            {totalWords.toLocaleString()} words drafted
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/write/projects/${projectId}/publish`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <CloudUpload className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Publish & Sync</span>
          </Link>
          {chapters.length > 0 && (
            <button
              type="button"
              onClick={() => exportNovelFile(data, 'md')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .md</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNewChapterModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New chapter</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search chapters by title, summary, or manuscript text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <SelectMenu
            value={arcFilter}
            options={[
              { value: 'all', label: 'All Arcs' },
              ...arcs.map((a) => ({
                value: a.id,
                label: `Arc ${a.arcNumber}: ${a.title}`,
              })),
            ]}
            onChange={setArcFilter}
            ariaLabel="Filter by Arc"
          />

          <SelectMenu
            value={statusFilter}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'idea', label: 'Idea' },
              { value: 'planned', label: 'Planned' },
              { value: 'drafting', label: 'Drafting' },
              { value: 'drafted', label: 'Drafted' },
              { value: 'revised', label: 'Revised' },
              { value: 'final', label: 'Final' },
            ]}
            onChange={setStatusFilter}
            ariaLabel="Filter by Status"
            align="right"
          />
        </div>
      </div>

      {/* Chapters List */}
      <div className="space-y-3">
        {filteredChapters.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-[var(--accent)] mx-auto opacity-80" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {searchQuery || arcFilter !== 'all' || statusFilter !== 'all'
                ? 'No chapters match your filters'
                : 'No chapters written yet'}
            </h3>
            <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto">
              Create your first chapter to start drafting prose and tracking your novel&apos;s progress.
            </p>
            <button
              type="button"
              onClick={openNewChapterModal}
              className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
            >
              + Create Chapter 1
            </button>
          </div>
        ) : (
          filteredChapters.map((ch) => {
            const arcName = ch.arcId ? arcMap.get(ch.arcId) : null;
            const povName = ch.povCharacterId ? charMap.get(ch.povCharacterId) : null;
            const locName = ch.locationId ? locMap.get(ch.locationId) : null;
            const prosePreview = ch.content?.trim() || ch.summary?.trim() || '';
            const sortedIdx = sortedChapters.findIndex((s) => s.id === ch.id);

            return (
              <div
                key={ch.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl p-4 sm:p-5 space-y-3 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                        Chapter {ch.chapterNumber}
                      </span>
                      <SelectMenu
                        value={ch.status}
                        options={[
                          { value: 'idea', label: 'Idea' },
                          { value: 'planned', label: 'Planned' },
                          { value: 'drafting', label: 'Drafting' },
                          { value: 'drafted', label: 'Drafted' },
                          { value: 'revised', label: 'Revised' },
                          { value: 'final', label: 'Final' },
                        ]}
                        onChange={(val) =>
                          updateChapter(ch.id, { status: val as ChapterStatus })
                        }
                        variant="subtle"
                        ariaLabel="Chapter Status"
                      />
                      <SheetSyncBadge chapter={ch} compact />
                      {arcName && <span className="text-xs text-[var(--ink-muted)]">{arcName}</span>}
                    </div>

                    <h2
                      className="text-lg font-semibold text-[var(--ink-primary)] truncate"
                      style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                    >
                      <Link
                        href={`/write/projects/${projectId}/chapters/${ch.id}`}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        {ch.title}
                      </Link>
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMove(ch.id, 'up')}
                      disabled={sortedIdx === 0}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-25 hover:bg-[var(--bg-elevated)] rounded-lg cursor-pointer"
                      title="Move Earlier"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(ch.id, 'down')}
                      disabled={sortedIdx === sortedChapters.length - 1}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-25 hover:bg-[var(--bg-elevated)] rounded-lg cursor-pointer"
                      title="Move Later"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => exportChapterFile(project.title, ch, 'md')}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] rounded-lg cursor-pointer"
                      title="Export Chapter (.md)"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          id: ch.id,
                          chapterNumber: ch.chapterNumber,
                          title: ch.title,
                          remoteChapterId: ch.remoteChapterId,
                        })
                      }
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] rounded-lg cursor-pointer"
                      title="Delete Chapter"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[var(--ink-secondary)] line-clamp-2 leading-relaxed">
                  {prosePreview || 'No prose or summary written yet.'}
                </p>

                <div className="pt-2.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                    <span className="font-mono text-[var(--ink-secondary)] font-medium">
                      {(ch.wordCount || 0).toLocaleString()} words
                    </span>
                    {povName && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {povName}
                      </span>
                    )}
                    {locName && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {locName}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {project.remoteNovelId && (
                      <button
                        type="button"
                        disabled={publishingId === ch.id}
                        onClick={async () => {
                          if (!project.remoteNovelId) return;
                          setPublishingId(ch.id);
                          try {
                            const saved = await saveRemoteChapter({
                              id: ch.remoteChapterId,
                              novelId: project.remoteNovelId,
                              number: ch.chapterNumber,
                              title: ch.title,
                              content: prepareChapterContentForSheet(ch),
                              status: 'published',
                              novelSlug: project.remoteSlug,
                            });
                            markChapterSynced(ch.id, {
                              remoteChapterId: saved.id,
                              remoteStatus: saved.status,
                              lastSyncedAt: new Date().toISOString(),
                            });
                            showToast(`Published Chapter ${ch.chapterNumber} to Hook-Novel`);
                          } catch (err) {
                            showToast(
                              err instanceof Error ? err.message : 'Failed to publish chapter',
                              'error'
                            );
                          } finally {
                            setPublishingId(null);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium disabled:opacity-50 cursor-pointer"
                      >
                        <CloudUpload className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>
                          {publishingId === ch.id
                            ? 'Syncing...'
                            : getChapterSyncState(ch) === 'published'
                            ? 'Republish'
                            : 'Publish'}
                        </span>
                      </button>
                    )}
                    <Link
                      href={`/write/projects/${projectId}/chapters/${ch.id}?tab=outline`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium"
                    >
                      <ListTree className="w-3.5 h-3.5" />
                      <span>Outline</span>
                    </Link>
                    <Link
                      href={`/write/projects/${projectId}/chapters/${ch.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-semibold"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Write</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Chapter Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
              Create New Chapter
            </h3>
            <form onSubmit={handleCreateAndWrite} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Chapter Title
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {arcs.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Story Arc
                  </label>
                  <SelectMenu
                    value={newArcId}
                    options={[
                      { value: '', label: 'Unassigned' },
                      ...arcs.map((a) => ({
                        value: a.id,
                        label: `Arc ${a.arcNumber}: ${a.title}`,
                      })),
                    ]}
                    onChange={setNewArcId}
                    className="w-full"
                  />
                </div>
              )}

              <div className="mt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Create & Start Writing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete Chapter {deleteTarget.chapterNumber}?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              This will permanently remove &ldquo;{deleteTarget.title}&rdquo; from local storage.
            </p>
            {deleteTarget.remoteChapterId && (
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
                  setDeleteTarget(null);
                  setDeleteRemoteToo(false);
                }}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (deleteRemoteToo && deleteTarget.remoteChapterId) {
                    try {
                      await deleteRemoteChapter(deleteTarget.remoteChapterId);
                    } catch (err) {
                      showToast(
                        err instanceof Error ? err.message : 'Failed to delete from Google Sheet',
                        'error'
                      );
                    }
                  }
                  deleteChapter(deleteTarget.id);
                  setDeleteTarget(null);
                  setDeleteRemoteToo(false);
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
