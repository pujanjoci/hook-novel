'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { getStoryBibleData } from '@/lib/storage/localStorage';
import { exportNovelFile } from '@/lib/export/manuscript';
import { ImportFromSheetModal } from '@/components/sheets/ImportFromSheetModal';
import {
  Library,
  Plus,
  Search,
  PenLine,
  Upload,
  Download,
  Copy,
  Trash2,
  FolderOpen,
  CloudDownload,
} from 'lucide-react';

export default function ProjectsDirectoryPage() {
  const router = useRouter();
  const {
    projectsList,
    projectId,
    storageUsage,
    switchProject,
    createNewProject,
    duplicateProjectById,
    deleteProjectById,
    exportAllProjects,
    importProject,
    createChapter,
  } = useProject();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [showSheetImportModal, setShowSheetImportModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newGenre, setNewGenre] = useState('Fantasy');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projectsList;
    return projectsList.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [projectsList, searchQuery]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createNewProject(newTitle.trim(), newGenre.trim() || 'Fiction');
    setShowNewModal(false);
    setNewTitle('');
  };

  const handleContinueWriting = (targetId: string) => {
    const novel = getStoryBibleData(targetId);
    const sorted = [...novel.chapters].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    if (sorted.length > 0) {
      switchProject(targetId, `/write/projects/${targetId}/chapters/${sorted[0].id}`);
      return;
    }

    switchProject(targetId);
    const created = createChapter({
      chapterNumber: 1,
      title: 'Chapter 1',
      status: 'drafting',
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
      order: 1,
    });
    router.push(`/write/projects/${targetId}/chapters/${created.id}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text) importProject(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5"
            style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
          >
            <Library className="w-6 h-6 text-[var(--accent)]" />
            Your Novels
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 tabular-nums">
            {storageUsage.novelCount} {storageUsage.novelCount === 1 ? 'novel' : 'novels'} ·{' '}
            {storageUsage.chapterCount} chapters · {storageUsage.totalWords.toLocaleString()} words
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSheetImportModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <CloudDownload className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Import from Sheet</span>
          </button>

          <button
            type="button"
            onClick={exportAllProjects}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup all</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New novel</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter novels by title or genre..."
          className="w-full pl-9 pr-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Novels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map((proj) => {
          const isActive = proj.id === projectId;
          const pct = Math.min(
            100,
            Math.round(((proj.wordCount || 0) / Math.max(1, proj.targetWordCount || 100000)) * 100)
          );

          return (
            <div
              key={proj.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isActive
                  ? 'bg-[var(--bg-surface)] border-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--ink-secondary)] font-medium truncate">
                      {proj.genre || 'Fiction'}
                    </span>
                    {proj.remoteNovelId && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md border font-medium shrink-0 ${
                          proj.isPublishedOnSite
                            ? 'bg-[var(--accent-soft)] text-[var(--status-done)] border-[var(--status-done)]/30'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {proj.isPublishedOnSite ? 'Published' : 'Sheet'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isActive && (
                      <span className="text-[11px] text-[var(--accent)] font-medium">Active</span>
                    )}
                    <span className="text-[11px] capitalize text-[var(--ink-muted)]">
                      {proj.status}
                    </span>
                  </div>
                </div>

                <div>
                  <h2
                    className="text-lg font-semibold text-[var(--ink-primary)] leading-snug"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    {proj.title}
                  </h2>
                  {proj.subtitle && (
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-1">
                      {proj.subtitle}
                    </p>
                  )}
                </div>

                {/* Word count progress */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[var(--ink-secondary)] font-medium">
                      {(proj.wordCount || 0).toLocaleString()} words
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {proj.chapterCount || 0} / {proj.targetChapters || 40} ch ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleContinueWriting(proj.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>{proj.chapterCount > 0 ? 'Continue writing' : 'Write Chapter 1'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchProject(proj.id, `/write/projects/${proj.id}`)}
                    className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                    title="Open Workspace"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>Updated {new Date(proj.updatedAt).toLocaleDateString()}</span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => exportNovelFile(getStoryBibleData(proj.id), 'md')}
                      className="p-1.5 rounded-md hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                      title="Export Manuscript (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateProjectById(proj.id)}
                      className="p-1.5 rounded-md hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                      title="Duplicate Novel"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id: proj.id, title: proj.title })}
                      className="p-1.5 rounded-md hover:bg-[var(--status-danger-soft)] hover:text-[var(--status-danger)] cursor-pointer"
                      title="Delete Novel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ImportFromSheetModal
        isOpen={showSheetImportModal}
        onClose={() => setShowSheetImportModal(false)}
      />

      {/* Create Novel Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
              Create New Novel
            </h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Novel Title
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Clockwork Sovereign"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Genre
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fantasy, Sci-Fi, Mystery"
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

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
                  Create Novel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Novel Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete &ldquo;{deleteTarget.title}&rdquo;?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              This will permanently remove this novel and all of its chapters.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProjectById(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Delete Novel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
