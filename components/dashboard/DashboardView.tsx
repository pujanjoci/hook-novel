'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { calculateStoryHealth } from '@/lib/storyHealth';
import { runContinuityAudit } from '@/lib/continuity/checker';
import { exportNovelFile } from '@/lib/export/manuscript';
import { SelectMenu } from '@/components/ui/SelectMenu';
import {
  PenLine,
  Plus,
  Download,
  FileText,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Library,
  Activity,
  CloudDownload,
  CloudUpload,
  Loader2,
} from 'lucide-react';

export function DashboardView() {
  const router = useRouter();
  const {
    data,
    projectId,
    projectsList,
    isSyncingFromSheets,
    syncNovelsFromSheets,
    updateProject,
    createChapter,
    switchProject,
  } = useProject();
  const { project, chapters, arcs, characters, mysteries } = data;

  const health = useMemo(() => calculateStoryHealth(data), [data]);
  const continuityIssues = useMemo(() => runContinuityAudit(data), [data]);

  const sortedChapters = useMemo(
    () =>
      [...chapters].sort(
        (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
      ),
    [chapters]
  );

  const mostRecentChapter = useMemo(() => {
    if (sortedChapters.length === 0) return null;
    return [...sortedChapters].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
  }, [sortedChapters]);

  const otherNovels = useMemo(
    () => projectsList.filter((p) => p.id !== projectId).slice(0, 3),
    [projectsList, projectId]
  );

  const wordProgressPct = Math.min(
    100,
    Math.round(
      ((project.currentWordCount || 0) / Math.max(1, project.targetWordCount || 100000)) * 100
    )
  );

  const handleStartOrCreateChapter = () => {
    if (mostRecentChapter) {
      router.push(`/write/projects/${projectId}/chapters/${mostRecentChapter.id}`);
      return;
    }
    const nextNum = 1;
    const ch = createChapter({
      chapterNumber: nextNum,
      title: 'Chapter 1',
      status: 'drafting',
      arcId: arcs[0]?.id,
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
    router.push(`/write/projects/${projectId}/chapters/${ch.id}`);
  };

  const handleNewChapter = () => {
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.chapterNumber || 0)) + 1
        : 1;
    const ch = createChapter({
      chapterNumber: nextNum,
      title: `Chapter ${nextNum}`,
      status: 'drafting',
      arcId: arcs[0]?.id,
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
    router.push(`/write/projects/${projectId}/chapters/${ch.id}`);
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {isSyncingFromSheets && (
        <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
          <span>Syncing novels from Google Sheets...</span>
        </div>
      )}

      {/* Active Novel Header */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--ink-secondary)] font-medium">
                {project.genre || 'Fiction'}
              </span>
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
                ariaLabel="Novel Status"
              />
            </div>

            <h1
              className="text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
            >
              {project.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              {project.logline || project.subtitle || 'Add a logline or start drafting your first chapter.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleStartOrCreateChapter}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>
                {mostRecentChapter
                  ? `Continue Ch. ${mostRecentChapter.chapterNumber}`
                  : 'Write Chapter 1'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNewChapter}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New chapter</span>
            </button>

            <button
              type="button"
              onClick={() => void syncNovelsFromSheets({ silent: false })}
              disabled={isSyncingFromSheets}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors disabled:opacity-50 cursor-pointer"
              title="Sync novels and chapters from Google Sheets"
            >
              {isSyncingFromSheets ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
              ) : (
                <CloudDownload className="w-3.5 h-3.5 text-[var(--accent)]" />
              )}
              <span className="hidden sm:inline">Sync Sheets</span>
            </button>

            <Link
              href={`/write/projects/${projectId}/publish`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
              title="Publish to Hook-Novel"
            >
              <CloudUpload className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="hidden sm:inline">Publish</span>
            </Link>

            {chapters.length > 0 && (
              <button
                type="button"
                onClick={() => exportNovelFile(data, 'md')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                title="Export full manuscript as Markdown"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export .md</span>
              </button>
            )}
          </div>
        </div>

        {/* Word Count Progress */}
        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
            <span className="text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink-primary)]">
                {(project.currentWordCount || 0).toLocaleString()}
              </strong>{' '}
              of {(project.targetWordCount || 100000).toLocaleString()} target words ({wordProgressPct}%)
            </span>
            <span className="text-[var(--ink-muted)]">
              {chapters.length} / {project.targetChapters || 40} chapters · {characters.length}{' '}
              characters · {mysteries.length} mysteries
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
              style={{ width: `${wordProgressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Chapters Section */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Chapters ({sortedChapters.length})
            </h2>
          </div>
          <Link
            href={`/write/projects/${projectId}/chapters`}
            className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
          >
            <span>Manage all</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {sortedChapters.length === 0 ? (
          <div className="py-8 text-center space-y-3 border border-dashed border-[var(--border-subtle)] rounded-xl">
            <p className="text-xs text-[var(--ink-muted)]">
              No chapters in &ldquo;{project.title}&rdquo; yet.
            </p>
            <button
              type="button"
              onClick={handleNewChapter}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write Chapter 1</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {sortedChapters.slice(0, 8).map((ch) => {
              const excerpt = ch.content?.trim() || ch.summary?.trim() || '';
              return (
                <div
                  key={ch.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                        Ch. {ch.chapterNumber}
                      </span>
                      <Link
                        href={`/write/projects/${projectId}/chapters/${ch.id}`}
                        className="text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--accent)] truncate"
                      >
                        {ch.title}
                      </Link>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--ink-muted)] capitalize">
                        {ch.status}
                      </span>
                    </div>
                    {excerpt && (
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-1">{excerpt}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                      {(ch.wordCount || 0).toLocaleString()} words
                    </span>
                    <Link
                      href={`/write/projects/${projectId}/chapters/${ch.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-primary)] transition-colors"
                    >
                      Write
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Other Novels Strip */}
      {otherNovels.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Library className="w-4 h-4 text-[var(--accent)]" />
              Other Novels
            </h2>
            <Link
              href="/write/projects"
              className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>All novels ({projectsList.length})</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {otherNovels.map((novel) => (
              <button
                key={novel.id}
                type="button"
                onClick={() => switchProject(novel.id, `/write/projects/${novel.id}`)}
                className="text-left p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>{novel.genre}</span>
                  <span className="font-mono tabular-nums">{novel.chapterCount} ch</span>
                </div>
                <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                  {novel.title}
                </div>
                <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                  {novel.wordCount.toLocaleString()} words
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Story Bible Health & Continuity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--accent)]" />
              Story Health
            </h2>
            <div className="flex items-center gap-3">
              <Link
                href={`/write/projects/${projectId}/powers`}
                className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Tiers & Powers
              </Link>
              <Link
                href={`/write/projects/${projectId}/story`}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                Edit Story Bible
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Plot Progression', value: health.plotProgressionScore },
              { label: 'Character Depth', value: health.characterDepthScore },
              { label: 'Worldbuilding & Powers', value: health.worldbuildingScore },
              { label: 'Mystery & Clues', value: health.mysteryProgressionScore },
              { label: 'Pacing & Hooks', value: health.pacingScore },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--ink-secondary)]">{metric.label}</span>
                  <span className="text-[var(--ink-muted)] font-mono tabular-nums">
                    {metric.value}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[var(--status-drafting)]" />
              Continuity Check ({continuityIssues.length})
            </h2>
            <Link
              href={`/write/projects/${projectId}/continuity`}
              className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>Full audit</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto mt-3 space-y-2 max-h-[240px] custom-scrollbar">
            {continuityIssues.length === 0 ? (
              <div className="py-8 text-center text-[var(--ink-muted)] space-y-2">
                <CheckCircle2 className="w-7 h-7 text-[var(--status-done)] mx-auto opacity-80" />
                <p className="text-xs">No continuity conflicts detected.</p>
              </div>
            ) : (
              continuityIssues.slice(0, 5).map((issue) => (
                <Link
                  key={issue.id}
                  href={issue.targetLink}
                  className="block p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-[var(--ink-primary)]">
                      {issue.title}
                    </span>
                    <span
                      className={`text-[10px] font-mono uppercase ${
                        issue.severity === 'critical'
                          ? 'text-[var(--status-danger)]'
                          : 'text-[var(--status-drafting)]'
                      }`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] line-clamp-2">
                    {issue.description}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
