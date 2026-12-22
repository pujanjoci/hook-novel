'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Arc } from '@/types/novel';
import {
  Milestone,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Users,
} from 'lucide-react';

export default function ArcsPage() {
  const { data, projectId, createArc, updateArc, deleteArc } = useProject();
  const { arcs, chapters, characters } = data;

  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newConflict, setNewConflict] = useState('');

  // Sort arcs by order or arcNumber
  const sortedArcs = [...arcs].sort((a, b) => a.order - b.order || a.arcNumber - b.arcNumber);

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedArcs.length) return;

    const currentArc = sortedArcs[index];
    const swapArc = sortedArcs[targetIndex];

    const tempOrder = currentArc.order;
    updateArc(currentArc.id, { order: swapArc.order, arcNumber: swapArc.arcNumber });
    updateArc(swapArc.id, { order: tempOrder, arcNumber: currentArc.arcNumber });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nextNum = sortedArcs.length + 1;
    createArc({
      arcNumber: nextNum,
      title: newTitle.trim(),
      summary: newSummary.trim(),
      status: 'planned',
      goal: newGoal.trim(),
      mainConflict: newConflict.trim(),
      characterIds: [],
      factionIds: [],
      mysteryIds: [],
      beats: {
        setup: '',
        incitingEvent: '',
        firstTurningPoint: '',
        risingAction: '',
        midpoint: '',
        crisis: '',
        climax: '',
        resolution: '',
        nextArcHook: '',
      },
      order: nextNum,
    });
    setShowNewModal(false);
    setNewTitle('');
    setNewSummary('');
    setNewGoal('');
    setNewConflict('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-5 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Milestone className="w-5 sm:w-6 h-5 sm:h-6 text-emerald-400" />
            Story Arcs & Milestone Manager
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organize major macro-narrative segments, core conflicts, goals, and 9-beat structures across the novel.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Arc
        </button>
      </div>

      {/* Vertical Arc Timeline */}
      <div className="space-y-6 max-w-3xl mx-auto py-2">
        {sortedArcs.length === 0 ? (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
            <Milestone className="w-8 h-8 text-emerald-400 mx-auto opacity-70" />
            <h3 className="text-sm font-semibold text-slate-200">No story arcs planned yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Define major story arcs to organize the macro progression, milestones, and 9-beat plot structures.
            </p>
            <button
              onClick={() => setShowNewModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
            >
              + Create First Story Arc
            </button>
          </div>
        ) : (
          sortedArcs.map((arc, idx) => {
            const arcChapters = chapters.filter((c) => c.arcId === arc.id);
            const isCompleted = arc.status === 'completed';
            const isActive = arc.status === 'active';

            return (
              <div key={arc.id} className="relative flex items-start gap-4 group">
                {/* Stepper Node & Vertical Line */}
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border shadow-md transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-400 scale-105'
                        : isCompleted
                        ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-[#181d27] text-slate-400 border-[#263147]'
                    }`}
                  >
                    {arc.arcNumber}
                  </div>
                  {idx < sortedArcs.length - 1 && (
                    <div className="w-0.5 h-24 bg-gradient-to-b from-blue-500/40 to-[#222938] my-1" />
                  )}
                </div>

                {/* Arc Summary Card */}
                <div className="flex-1 bg-[#13161c] border border-[#222733] hover:border-[#2e374d] rounded-2xl p-5 space-y-3 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase font-semibold ${
                            isActive
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : isCompleted
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-[#1e2330] text-slate-400'
                          }`}
                        >
                          {arc.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {arcChapters.length} chapter(s) assigned
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-100">
                        Arc {arc.arcNumber} — {arc.title}
                      </h3>
                    </div>

                    {/* Order reorder buttons */}
                    <div className="flex items-center gap-1 self-start sm:self-auto">
                      <button
                        onClick={() => handleMove(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-20 hover:bg-[#1a202d]"
                        title="Move Arc Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMove(idx, 'down')}
                        disabled={idx === sortedArcs.length - 1}
                        className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-20 hover:bg-[#1a202d]"
                        title="Move Arc Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete Arc ${arc.arcNumber}: ${arc.title}?`)) {
                            deleteArc(arc.id);
                          }
                        }}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete Arc"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {arc.summary || 'No narrative summary written.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    {arc.goal && (
                      <div className="p-2.5 rounded-xl bg-[#171b24] border border-[#202736]">
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">
                          Arc Goal
                        </span>
                        <p className="text-slate-300 line-clamp-2">{arc.goal}</p>
                      </div>
                    )}
                    {arc.mainConflict && (
                      <div className="p-2.5 rounded-xl bg-[#171b24] border border-[#202736]">
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">
                          Main Conflict
                        </span>
                        <p className="text-slate-300 line-clamp-2">{arc.mainConflict}</p>
                      </div>
                    )}
                  </div>

                  {/* Open Story Beats Button */}
                  <div className="pt-2 flex items-center justify-between border-t border-[#1d2331]">
                    <span className="text-[11px] text-slate-500">
                      Story Beats: {arc.beats?.climax ? 'Climax Defined' : 'Incomplete'}
                    </span>
                    <Link
                      href={`/write/projects/${projectId}/arcs/${arc.id}`}
                      className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
                    >
                      <span>Story Beats & Detail View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Arc Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Create Story Arc</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Arc Title *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The First Awakening"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Arc Narrative Summary
                </label>
                <textarea
                  rows={2}
                  placeholder="What happens in this arc?"
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Core Goal</label>
                <input
                  type="text"
                  placeholder="What must be achieved?"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Main Conflict</label>
                <input
                  type="text"
                  placeholder="Who or what clashes?"
                  value={newConflict}
                  onChange={(e) => setNewConflict(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div className="mt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium"
                >
                  Create Arc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
