'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { PlotThread, PlotThreadStatus } from '@/types/novel';
import { Layers, Plus, Trash2, Edit, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function PlotThreadsPage() {
  const { data, createPlotThread, updatePlotThread, deletePlotThread } = useProject();
  const { plotThreads, chapters, characters, mysteries } = data;

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // New plot thread form
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStartChap, setNewStartChap] = useState('');
  const [newResolutionChap, setNewResolutionChap] = useState('');

  const unresolvedThreads = plotThreads.filter(
    (pt) => pt.status !== 'resolved' && pt.status !== 'abandoned'
  );
  const escalatingThreads = plotThreads.filter((pt) => pt.status === 'escalating');

  const filteredThreads = plotThreads.filter(
    (pt) => statusFilter === 'all' || pt.status === statusFilter
  );

  const handleUpdate = (ptId: string, field: string, val: any) => {
    updatePlotThread(ptId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPlotThread({
      name: newName.trim(),
      description: newDesc.trim(),
      startedInChapterId: newStartChap || undefined,
      plannedResolutionChapterId: newResolutionChap || undefined,
      status: 'active',
      characterIds: [],
    });
    setShowNewModal(false);
    setNewName('');
    setNewDesc('');
    setNewStartChap('');
    setNewResolutionChap('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Layers className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Plot Thread Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage concurrent subplots, brewing crises, and character storylines to prevent dropped arcs.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Plot Thread
        </button>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
            Active / Unresolved
          </span>
          <div className="text-2xl font-bold text-slate-100">{unresolvedThreads.length}</div>
          <p className="text-[11px] text-slate-500">Threads currently in flight</p>
        </div>

        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-1">
          <span className="text-xs text-rose-400 uppercase tracking-wider font-semibold">
            Escalating Conflict
          </span>
          <div className="text-2xl font-bold text-rose-400">{escalatingThreads.length}</div>
          <p className="text-[11px] text-slate-500">Threads reaching critical mass</p>
        </div>

        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-1">
          <span className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">
            Resolved Threads
          </span>
          <div className="text-2xl font-bold text-emerald-400">
            {plotThreads.filter((pt) => pt.status === 'resolved').length}
          </div>
          <p className="text-[11px] text-slate-500">Successfully concluded story arcs</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">All Thread Statuses</option>
          <option value="planned">Planned</option>
          <option value="active">Active</option>
          <option value="dormant">Dormant</option>
          <option value="escalating">Escalating</option>
          <option value="resolved">Resolved</option>
          <option value="abandoned">Abandoned</option>
        </select>
      </div>

      {/* Threads List */}
      <div className="space-y-3">
        {filteredThreads.length === 0 ? (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-blue-400 mx-auto opacity-70" />
            <h3 className="text-sm font-semibold text-slate-200">No plot threads tracked yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Track subplots, political machinations, character romances, and investigative arcs across your chapters.
            </p>
            <button
              onClick={() => setShowNewModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
            >
              + Create Plot Thread
            </button>
          </div>
        ) : (
          filteredThreads.map((pt) => {
            const startChap = chapters.find((c) => c.id === pt.startedInChapterId);
            const resChap = chapters.find((c) => c.id === pt.plannedResolutionChapterId);

            return (
              <div
                key={pt.id}
                className="bg-[#13161c] border border-[#222733] hover:border-[#2e374d] rounded-2xl p-5 space-y-3 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase font-semibold ${
                          pt.status === 'resolved'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : pt.status === 'escalating'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : pt.status === 'active'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-[#202636] text-slate-400'
                        }`}
                      >
                        {pt.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Origin: {startChap ? `Ch. ${startChap.chapterNumber}` : 'Unset'} → Planned:{' '}
                        {resChap ? `Ch. ${resChap.chapterNumber}` : 'Unscheduled'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-100">{pt.name}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{pt.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={pt.status}
                      onChange={(e: any) => handleUpdate(pt.id, 'status', e.target.value)}
                      className="px-2.5 py-1 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="planned">Planned</option>
                      <option value="active">Active</option>
                      <option value="dormant">Dormant</option>
                      <option value="escalating">Escalating</option>
                      <option value="resolved">Resolved</option>
                      <option value="abandoned">Abandoned</option>
                    </select>

                    <button
                      onClick={() => {
                        if (confirm(`Delete thread "${pt.name}"?`)) {
                          deletePlotThread(pt.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Thread Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Add Plot Thread</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Thread Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Black-Market Void Crystal Smuggling"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="What conflict or stakes are involved?"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Started In Chapter
                  </label>
                  <select
                    value={newStartChap}
                    onChange={(e) => setNewStartChap(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="">Unset</option>
                    {chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        Ch. {ch.chapterNumber}: {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Planned Resolution
                  </label>
                  <select
                    value={newResolutionChap}
                    onChange={(e) => setNewResolutionChap(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="">Unscheduled</option>
                    {chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        Ch. {ch.chapterNumber}: {ch.title}
                      </option>
                    ))}
                  </select>
                </div>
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
                  Create Thread
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
