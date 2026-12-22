'use client';

import React, { useEffect, useState } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import {
  buildStoryBibleFromRemote,
  fetchRemoteChapters,
  fetchRemoteNovels,
} from '@/lib/sheets/client';
import type { RemoteNovel } from '@/lib/sheets/types';
import { CloudDownload, Loader2, X, BookOpen, ExternalLink } from 'lucide-react';

interface ImportFromSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportFromSheetModal({ isOpen, onClose }: ImportFromSheetModalProps) {
  const { projectsList, switchProject, importRemoteStoryBible, showToast } = useProject();
  const [novels, setNovels] = useState<RemoteNovel[]>([]);
  const [loading, setLoading] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
      fetchRemoteNovels()
        .then((list) => {
          if (!cancelled) setNovels(list);
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Failed to load novels from Google Sheet');
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImport = async (novel: RemoteNovel) => {
    setImportingId(novel.id);
    setError(null);
    try {
      const chapters = await fetchRemoteChapters(novel.id, true);
      const storyBible = buildStoryBibleFromRemote(novel, chapters);
      importRemoteStoryBible(storyBible);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to import novel';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <CloudDownload className="w-4 h-4 text-[var(--accent)]" />
              Import Novel from Google Sheet
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Pull an existing novel and its chapters into Novel Builder&apos;s local Story Bible.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 custom-scrollbar">
          {loading && (
            <div className="py-12 text-center text-xs text-[var(--ink-muted)] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
              <span>Loading novels from Google Sheets...</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-[var(--status-danger-soft)] border border-[var(--status-danger)]/30 text-xs text-[var(--status-danger)]">
              {error}
            </div>
          )}

          {!loading && !error && novels.length === 0 && (
            <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
              No novels found in the connected Google Sheet.
            </div>
          )}

          {!loading &&
            novels.map((novel) => {
              const linkedLocal = projectsList.find((p) => p.remoteNovelId === novel.id);
              const isBusy = importingId === novel.id;

              return (
                <div
                  key={novel.id}
                  className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                        {novel.title}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${
                          novel.isPublished
                            ? 'bg-[var(--accent-soft)] text-[var(--status-done)] border-[var(--status-done)]/30'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {novel.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      by {novel.author || 'Unknown'} · {novel.chapterCount} chapters ·{' '}
                      {novel.wordCount.toLocaleString()} words
                    </p>
                    {novel.genres.length > 0 && (
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        {novel.genres.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {linkedLocal ? (
                      <button
                        type="button"
                        onClick={() => {
                          switchProject(linkedLocal.id);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Open local copy</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(importingId)}
                        onClick={() => handleImport(novel)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CloudDownload className="w-3.5 h-3.5" />
                        )}
                        <span>{isBusy ? 'Importing...' : 'Import Novel'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <span>Story Bible data stays local in your browser.</span>
          <span className="inline-flex items-center gap-1">
            <ExternalLink className="w-3 h-3" />
            Shared Google Sheets Backend
          </span>
        </div>
      </div>
    </div>
  );
}
