'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { StoryBeats } from '@/types/novel';
import {
  Milestone,
  ArrowLeft,
  Trash2,
  FileText,
  Plus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

export default function ArcDetailPage() {
  const params = useParams();
  const arcId = params?.arcId as string;
  const router = useRouter();

  const { data, projectId, updateArc, deleteArc } = useProject();
  const { arcs, chapters } = data;

  const arc = arcs.find((a) => a.id === arcId);

  if (!arc) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">Arc not found</h2>
        <Link href={`/write/projects/${projectId}/arcs`} className="text-xs text-blue-400 hover:underline">
          ← Return to Arcs
        </Link>
      </div>
    );
  }

  const handleUpdate = (field: string, val: any) => {
    updateArc(arcId, { [field]: val });
  };

  const handleUpdateBeat = (beatName: keyof StoryBeats, val: string) => {
    updateArc(arcId, {
      beats: {
        ...arc.beats,
        [beatName]: val,
      },
    });
  };

  const arcChapters = chapters.filter((c) => c.arcId === arcId);

  const beatsList: Array<{ key: keyof StoryBeats; label: string; stage: string }> = [
    { key: 'setup', label: '1. Setup & Status Quo', stage: 'Act I' },
    { key: 'incitingEvent', label: '2. Inciting Event', stage: 'Act I' },
    { key: 'firstTurningPoint', label: '3. First Turning Point (Plot Point 1)', stage: 'Act I -> II' },
    { key: 'risingAction', label: '4. Rising Action & Escalation', stage: 'Act II' },
    { key: 'midpoint', label: '5. Midpoint Pivot (Major Shift)', stage: 'Act II' },
    { key: 'crisis', label: '6. Crisis / Dark Night', stage: 'Act II -> III' },
    { key: 'climax', label: '7. Climax (Final Confrontation)', stage: 'Act III' },
    { key: 'resolution', label: '8. Resolution & Immediate Aftermath', stage: 'Act III' },
    { key: 'nextArcHook', label: '9. Next Arc Hook (Forward Momentum)', stage: 'Epilogue' },
  ];

  return (
    <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href={`/write/projects/${projectId}/arcs`}
            className="p-2 rounded-xl bg-[#181c25] border border-[#2a3142] text-slate-400 hover:text-slate-200 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              Arc {arc.arcNumber} — {arc.title}
            </h1>
            <p className="text-xs text-slate-400">9-Beat Story Structure & Chapter Sequencing</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={arc.status}
            onChange={(e: any) => handleUpdate('status', e.target.value)}
            className="px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
          >
            <option value="planned">Status: Planned</option>
            <option value="active">Status: Active</option>
            <option value="completed">Status: Completed</option>
          </select>

          <button
            onClick={() => {
              if (confirm(`Delete Arc ${arc.arcNumber}: ${arc.title}?`)) {
                deleteArc(arcId);
                router.push(`/write/projects/${projectId}/arcs`);
              }
            }}
            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Core Arc Meta Card */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Arc Title</label>
            <input
              type="text"
              value={arc.title}
              onChange={(e) => handleUpdate('title', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-sm font-semibold text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Macro Goal</label>
            <input
              type="text"
              value={arc.goal}
              onChange={(e) => handleUpdate('goal', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Narrative Summary
          </label>
          <textarea
            rows={2}
            value={arc.summary}
            onChange={(e) => handleUpdate('summary', e.target.value)}
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Main Conflict</label>
          <input
            type="text"
            value={arc.mainConflict}
            onChange={(e) => handleUpdate('mainConflict', e.target.value)}
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
          />
        </div>
      </div>

      {/* STORY BEATS (The 9-step progression) */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            Story Beats Architecture (9-Stage Flow)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Craft the narrative spine of this arc from opening catalyst to climax and hook.
          </p>
        </div>

        <div className="space-y-4">
          {beatsList.map((beat, idx) => {
            const beatValue = arc.beats?.[beat.key] || '';

            return (
              <div key={beat.key} className="flex gap-4 items-start relative">
                {/* Stepper Indicator */}
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-7 h-7 rounded-lg bg-[#1a202d] border border-[#283248] flex items-center justify-center text-xs font-mono font-bold text-blue-400">
                    {idx + 1}
                  </div>
                  {idx < beatsList.length - 1 && (
                    <div className="w-0.5 h-16 bg-[#212735] my-1" />
                  )}
                </div>

                {/* Beat Input Box */}
                <div className="flex-1 bg-[#171b24] border border-[#242c3d] rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{beat.label}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">{beat.stage}</span>
                  </div>
                  <textarea
                    rows={2}
                    value={beatValue}
                    onChange={(e) => handleUpdateBeat(beat.key, e.target.value)}
                    placeholder={`Describe the ${beat.label.toLowerCase()}...`}
                    className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapters in this Arc */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            Chapters in Arc {arc.arcNumber} ({arcChapters.length})
          </h3>
          <Link
            href={`/write/projects/${projectId}/chapters`}
            className="text-xs text-blue-400 hover:underline"
          >
            Manage in Chapter Manager →
          </Link>
        </div>

        <div className="space-y-1.5">
          {arcChapters.length === 0 ? (
            <p className="text-xs text-slate-500">No chapters currently assigned to this arc.</p>
          ) : (
            arcChapters.map((ch) => (
              <Link
                key={ch.id}
                href={`/write/projects/${projectId}/chapters/${ch.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-[#171b24] hover:bg-[#1d2331] text-xs text-slate-300 border border-[#242c3d] transition-colors"
              >
                <div>
                  <span className="font-semibold text-slate-200">
                    Ch. {ch.chapterNumber}: {ch.title}
                  </span>
                  {ch.purpose && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{ch.purpose}</p>
                  )}
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono uppercase bg-[#202736] text-slate-400">
                  {ch.status}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
