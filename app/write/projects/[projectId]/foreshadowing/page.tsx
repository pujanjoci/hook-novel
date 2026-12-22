'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Foreshadowing, ForeshadowingStatus } from '@/types/novel';
import { Eye, Plus, Trash2, Edit, AlertCircle, CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function ForeshadowingPage() {
  const {
    data,
    projectId,
    createForeshadowing,
    updateForeshadowing,
    deleteForeshadowing,
  } = useProject();
  const { foreshadowing, chapters } = data;

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // New foreshadowing modal state
  const [newDetail, setNewDetail] = useState('');
  const [newHintsAt, setNewHintsAt] = useState('');
  const [newIntroChap, setNewIntroChap] = useState('');
  const [newPayoffChap, setNewPayoffChap] = useState('');

  // Chapter order map
  const maxDraftedNum = useMemo(() => {
    return chapters
      .filter((c) => c.status !== 'idea' && c.status !== 'planned')
      .reduce((max, c) => Math.max(max, c.chapterNumber), 0);
  }, [chapters]);

  // Dashboard Stats
  const unpaidItems = useMemo(
    () => foreshadowing.filter((f) => f.status === 'planted' || f.status === 'reinforced'),
    [foreshadowing]
  );

  const recentlyPlanted = useMemo(
    () =>
      foreshadowing
        .filter((f) => f.status === 'planted')
        .slice(-3)
        .reverse(),
    [foreshadowing]
  );

  const overdueItems = useMemo(() => {
    return foreshadowing.filter((f) => {
      if (f.status === 'paid_off' || !f.plannedPayoffChapterId) return false;
      const payoffChap = chapters.find((c) => c.id === f.plannedPayoffChapterId);
      return Boolean(payoffChap && payoffChap.chapterNumber <= maxDraftedNum);
    });
  }, [foreshadowing, chapters, maxDraftedNum]);

  const filteredItems = foreshadowing.filter(
    (f) => statusFilter === 'all' || f.status === statusFilter
  );

  const handleUpdate = (fId: string, field: string, val: any) => {
    updateForeshadowing(fId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDetail.trim()) return;
    createForeshadowing({
      detail: newDetail.trim(),
      hintsAt: newHintsAt.trim(),
      firstAppearanceChapterId: newIntroChap || undefined,
      plannedPayoffChapterId: newPayoffChap || undefined,
      status: 'planted',
      notes: '',
    });
    setShowNewModal(false);
    setNewDetail('');
    setNewHintsAt('');
    setNewIntroChap('');
    setNewPayoffChap('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Eye className="w-5 sm:w-6 h-5 sm:h-6 text-emerald-400" />
            Foreshadowing Tracker & Setup Pipeline
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ensure no setup detail is forgotten; track planted clues, narrative echoes, and overdue payoffs.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Plant Foreshadowing
        </button>
      </div>

      {/* Dashboard KPI Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Unpaid */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Unpaid Foreshadowing
            </span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{unpaidItems.length}</div>
          <p className="text-[11px] text-slate-500">Actively planted setups awaiting resolution</p>
        </div>

        {/* Recently Planted */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Recently Planted
            </span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{recentlyPlanted.length}</div>
          <p className="text-[11px] text-slate-500">Latest hints introduced into drafts</p>
        </div>

        {/* Overdue Payoffs */}
        <div
          className={`border rounded-2xl p-5 space-y-1.5 ${
            overdueItems.length > 0
              ? 'bg-rose-500/5 border-rose-500/30'
              : 'bg-[#13161c] border-[#222733]'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Overdue Payoffs</span>
            <AlertCircle
              className={`w-4 h-4 ${overdueItems.length > 0 ? 'text-rose-400' : 'text-slate-500'}`}
            />
          </div>
          <div
            className={`text-2xl font-bold ${
              overdueItems.length > 0 ? 'text-rose-400' : 'text-slate-100'
            }`}
          >
            {overdueItems.length}
          </div>
          <p className="text-[11px] text-slate-500">
            {overdueItems.length > 0
              ? 'Draft has passed planned payoff chapter!'
              : 'All setups on schedule'}
          </p>
        </div>
      </div>

      {/* Filter Selector */}
      <div className="flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">All Foreshadowing Statuses</option>
          <option value="planned">Planned</option>
          <option value="planted">Planted</option>
          <option value="reinforced">Reinforced</option>
          <option value="paid_off">Paid Off</option>
          <option value="missed">Missed</option>
        </select>
      </div>

      {/* Foreshadowing Entries List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
            <Eye className="w-8 h-8 text-amber-400 mx-auto opacity-70" />
            <h3 className="text-sm font-semibold text-slate-200">No foreshadowing planted yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Track narrative clues, symbolic motifs, and setups early in your manuscript so you never miss a satisfying payoff.
            </p>
            <button
              onClick={() => setShowNewModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
            >
              + Plant Foreshadowing
            </button>
          </div>
        ) : (
          filteredItems.map((f) => {
            const introChap = chapters.find((c) => c.id === f.firstAppearanceChapterId);
            const payoffChap = chapters.find((c) => c.id === f.plannedPayoffChapterId);

            return (
              <div
                key={f.id}
                className="bg-[#13161c] border border-[#222733] hover:border-[#2e3647] rounded-2xl p-5 space-y-3 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-mono font-semibold ${
                          f.status === 'paid_off'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : f.status === 'reinforced'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : f.status === 'missed'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {f.status}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Setup: {introChap ? `Ch. ${introChap.chapterNumber}` : 'Unscheduled'} → Payoff:{' '}
                        {payoffChap ? `Ch. ${payoffChap.chapterNumber}` : 'Unscheduled'}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-100">{f.detail}</h3>
                    <p className="text-xs text-slate-400">
                      <strong className="text-slate-300">Hints at:</strong> {f.hintsAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={f.status}
                      onChange={(e: any) => handleUpdate(f.id, 'status', e.target.value)}
                      className="px-2.5 py-1 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="planned">Planned</option>
                      <option value="planted">Planted</option>
                      <option value="reinforced">Reinforced</option>
                      <option value="paid_off">Paid Off</option>
                      <option value="missed">Missed</option>
                    </select>

                    <button
                      onClick={() => {
                        if (confirm('Delete this foreshadowing entry?')) {
                          deleteForeshadowing(f.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {f.notes && (
                  <p className="text-[11px] text-slate-500 italic bg-[#171b24] p-2 rounded-lg border border-[#202736]">
                    Note: {f.notes}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* New Foreshadowing Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Plant Foreshadowing</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Foreshadowing Detail *
                </label>
                <textarea
                  rows={2}
                  required
                  autoFocus
                  placeholder="e.g. A character refuses to touch copper handles without gloves..."
                  value={newDetail}
                  onChange={(e) => setNewDetail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  What It Hints At *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Their latent sensitivity to electromagnetic strand friction..."
                  value={newHintsAt}
                  onChange={(e) => setNewHintsAt(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    First Appearance
                  </label>
                  <select
                    value={newIntroChap}
                    onChange={(e) => setNewIntroChap(e.target.value)}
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

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Planned Payoff
                  </label>
                  <select
                    value={newPayoffChap}
                    onChange={(e) => setNewPayoffChap(e.target.value)}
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
                  Plant Setup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
