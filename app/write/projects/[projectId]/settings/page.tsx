'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { exportNovelFile } from '@/lib/export/manuscript';
import { SelectMenu } from '@/components/ui/SelectMenu';
import {
  Settings,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  AlertTriangle,
  FileText,
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const {
    data,
    projectId,
    storageUsage,
    updateProject,
    deleteCurrentProject,
    resetToSample,
    clearAllDataAndStartFresh,
    resetProjectToBlank,
    exportProject,
    exportAllProjects,
    importProject,
  } = useProject();
  const { project } = data;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        importProject(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-[var(--border-subtle)]">
        <h1
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5"
          style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
        >
          <Settings className="w-6 h-6 text-[var(--accent)]" />
          Settings & Backups
        </h1>
      </div>

      {/* Library Overview */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xs font-semibold text-[var(--ink-primary)]">Library Overview</h2>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--ink-muted)] block">Novels</span>
            <span className="text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
              {storageUsage.novelCount}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--ink-muted)] block">Total Chapters</span>
            <span className="text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
              {storageUsage.chapterCount}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--ink-muted)] block">Total Words</span>
            <span className="text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
              {storageUsage.totalWords.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Novel Attributes */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xs font-semibold text-[var(--ink-primary)]">Novel Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Novel Title
            </label>
            <input
              type="text"
              value={project.title}
              onChange={(e) => updateProject({ title: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs font-semibold text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Genre
            </label>
            <input
              type="text"
              value={project.genre}
              onChange={(e) => updateProject({ genre: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
            Subtitle
          </label>
          <input
            type="text"
            value={project.subtitle}
            onChange={(e) => updateProject({ subtitle: e.target.value })}
            placeholder="Optional subtitle or series name"
            className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Status
            </label>
            <SelectMenu
              value={project.status}
              options={[
                { value: 'planning', label: 'Planning' },
                { value: 'writing', label: 'Writing' },
                { value: 'revision', label: 'Revision' },
                { value: 'completed', label: 'Completed' },
              ]}
              onChange={(val) =>
                updateProject({ status: val as typeof project.status })
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Target Words
            </label>
            <input
              type="number"
              value={project.targetWordCount || 100000}
              onChange={(e) => updateProject({ targetWordCount: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none font-mono tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Target Chapters
            </label>
            <input
              type="number"
              value={project.targetChapters || 40}
              onChange={(e) => updateProject({ targetChapters: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="pt-2 text-[11px] text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>
            Novel ID: <strong className="font-mono text-[var(--ink-secondary)]">{project.id}</strong>
          </span>
          <span>
            Last Saved:{' '}
            <strong className="font-mono text-[var(--ink-secondary)]">
              {new Date(project.updatedAt).toLocaleString()}
            </strong>
          </span>
        </div>
      </div>

      {/* Backups & Manuscript Exports */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
          Backups, Import & Manuscript Export
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={exportAllProjects}
            className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-left space-y-1 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <Download className="w-4 h-4 text-[var(--accent)]" />
              Export All Novels (.json)
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Full backup of every novel and chapter.
            </p>
          </button>

          <button
            type="button"
            onClick={exportProject}
            className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-left space-y-1 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <Download className="w-4 h-4 text-[var(--accent)]" />
              Export This Novel (.json)
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Portable JSON archive for &ldquo;{project.title}&rdquo;.
            </p>
          </button>

          <button
            type="button"
            onClick={() => exportNovelFile(data, 'md')}
            className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left space-y-1 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[var(--ink-secondary)]" />
              Export Manuscript (.md)
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              All chapters compiled in reading order as Markdown.
            </p>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left space-y-1 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-[var(--ink-secondary)]" />
              Import Backup (.json)
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Restore a single novel or a full multi-novel library file.
            </p>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Maintenance & Danger Zone */}
      <div className="bg-[var(--bg-surface)] border border-[var(--status-danger)]/40 rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xs font-semibold text-[var(--status-danger)] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4" />
          Maintenance & Danger Zone
        </h2>

        <div className="divide-y divide-[var(--border-subtle)] text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0">
            <div>
              <span className="font-semibold text-[var(--ink-primary)] block">
                Load Sample Reference Novel
              </span>
              <p className="text-[var(--ink-muted)] mt-0.5">
                Adds the sample novel &ldquo;The Glass Sovereign&rdquo; to your library alongside your existing novels.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="px-3.5 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] rounded-lg font-medium shrink-0 cursor-pointer"
            >
              Load Sample Novel
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
            <div>
              <span className="font-semibold text-[var(--ink-primary)] block">
                Reset &ldquo;{project.title}&rdquo; to Blank
              </span>
              <p className="text-[var(--ink-muted)] mt-0.5">
                Clears chapters and story bible entries in this novel while keeping its title.
              </p>
            </div>
            <button
              type="button"
              onClick={() => resetProjectToBlank()}
              className="px-3.5 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] rounded-lg font-medium shrink-0 cursor-pointer"
            >
              Reset Novel
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
            <div>
              <span className="font-semibold text-[var(--status-danger)] block">
                Delete This Novel
              </span>
              <p className="text-[var(--ink-muted)] mt-0.5">
                Permanently removes &ldquo;{project.title}&rdquo;.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3.5 py-1.5 bg-[var(--status-danger)] text-white rounded-lg font-medium shrink-0 cursor-pointer"
            >
              Delete Novel
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 last:pb-0">
            <div>
              <span className="font-semibold text-[var(--status-danger)] block">
                Clear All Novels & Start Fresh
              </span>
              <p className="text-[var(--ink-muted)] mt-0.5">
                Wipes every novel and creates one blank novel.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowClearAllConfirm(true)}
              className="px-3.5 py-1.5 bg-[var(--status-danger-soft)] text-[var(--status-danger)] border border-[var(--status-danger)]/40 rounded-lg font-medium shrink-0 cursor-pointer"
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* Load Sample Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 text-center space-y-3">
            <RefreshCw className="w-7 h-7 text-[var(--accent)] mx-auto" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Load Sample Novel?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Your other novels remain untouched. You can switch back anytime.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetToSample();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-1.5 bg-[var(--accent)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
              >
                Load Sample
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Novel Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 text-center space-y-3">
            <Trash2 className="w-7 h-7 text-[var(--status-danger)] mx-auto" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete &ldquo;{project.title}&rdquo;?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              This action cannot be undone unless you exported a JSON backup.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCurrentProject();
                  setShowDeleteConfirm(false);
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Delete Novel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Modal */}
      {showClearAllConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5 text-center space-y-3">
            <Trash2 className="w-7 h-7 text-[var(--status-danger)] mx-auto" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Clear All Novels?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Every novel and chapter will be permanently deleted.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowClearAllConfirm(false)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllDataAndStartFresh();
                  setShowClearAllConfirm(false);
                  router.push('/write');
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
