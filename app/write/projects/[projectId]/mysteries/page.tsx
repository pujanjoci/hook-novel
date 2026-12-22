'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Mystery, MysteryStatus } from '@/types/novel';
import { HelpCircle, Plus, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function MysteriesPage() {
  const { data, createMystery, updateMystery, deleteMystery } = useProject();
  const { mysteries, chapters, characters, arcs } = data;

  const [revealSpoilers, setRevealSpoilers] = useState(false);
  const [selectedMysteryId, setSelectedMysteryId] = useState<string | null>(mysteries[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // New mystery form state
  const [newName, setNewName] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newActual, setNewActual] = useState('');
  const [newSuspected, setNewSuspected] = useState('');

  // Clue addition state
  const [newClue, setNewClue] = useState('');
  const [newFalseClue, setNewFalseClue] = useState('');

  const selectedMystery = mysteries.find((m) => m.id === selectedMysteryId);

  const handleUpdate = (mystId: string, field: string, val: any) => {
    updateMystery(mystId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createMystery({
      name: newName.trim(),
      question: newQuestion.trim(),
      status: 'planned',
      knownClues: [],
      falseClues: [],
      suspectedExplanation: newSuspected.trim(),
      actualExplanation: newActual.trim(),
      importance: 'major',
      relatedCharacterIds: [],
      relatedArcIds: [],
    });
    setSelectedMysteryId(created.id);
    setShowNewModal(false);
    setNewName('');
    setNewQuestion('');
    setNewActual('');
    setNewSuspected('');
  };

  const addClue = (field: 'knownClues' | 'falseClues', clue: string) => {
    if (!selectedMystery || !clue.trim()) return;
    const current = selectedMystery[field] || [];
    handleUpdate(selectedMystery.id, field, [...current, clue.trim()]);
  };

  const removeClue = (field: 'knownClues' | 'falseClues', clueToRemove: string) => {
    if (!selectedMystery) return;
    const current = selectedMystery[field] || [];
    handleUpdate(
      selectedMystery.id,
      field,
      current.filter((c) => c !== clueToRemove)
    );
  };

  const filteredMysteries = mysteries.filter(
    (m) => statusFilter === 'all' || m.status === statusFilter
  );

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <HelpCircle className="w-5 sm:w-6 h-5 sm:h-6 text-amber-400" />
            Mystery & Secrets Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track narrative enigmas, planted clues, red herrings, and planned reveal chapters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Spoiler toggle button */}
          <button
            onClick={() => setRevealSpoilers(!revealSpoilers)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              revealSpoilers
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-[#181d27] border-[#293245] text-slate-300 hover:text-white'
            }`}
          >
            {revealSpoilers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{revealSpoilers ? 'Hide Spoilers' : 'Reveal Spoilers'}</span>
          </button>

          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Mystery
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">All Mystery Statuses</option>
          <option value="planned">Planned</option>
          <option value="introduced">Introduced</option>
          <option value="developing">Developing</option>
          <option value="partially_revealed">Partially Revealed</option>
          <option value="solved">Solved</option>
          <option value="abandoned">Abandoned</option>
        </select>
      </div>

      {/* Grid: Mysteries List on Left, Detail on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Mysteries list cards */}
        <div className="space-y-2 lg:col-span-1">
          {filteredMysteries.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-[#13161c] border border-[#222733] rounded-xl space-y-2">
              <HelpCircle className="w-5 h-5 text-amber-400 mx-auto opacity-60" />
              <p>No mysteries tracked yet.</p>
              <button
                onClick={() => setShowNewModal(true)}
                className="px-3 py-1 bg-amber-600/20 text-amber-400 border border-amber-500/30 rounded-lg text-xs hover:bg-amber-600/30 transition-colors"
              >
                + Add Mystery
              </button>
            </div>
          ) : (
            filteredMysteries.map((myst) => {
              const isSelected = myst.id === selectedMystery?.id;
              return (
                <div
                  key={myst.id}
                  onClick={() => setSelectedMysteryId(myst.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#221c22] border-amber-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs truncate">{myst.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        myst.status === 'solved'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : myst.status === 'developing'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-[#242b3b] text-slate-400'
                      }`}
                    >
                      {myst.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">
                    {myst.question || 'No question set'}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Selected Mystery Dossier */}
        {selectedMystery ? (
          <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-100">{selectedMystery.name}</h2>
                <p className="text-xs text-amber-400 mt-0.5">
                  Importance: {selectedMystery.importance.toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => {
                  if (confirm(`Delete mystery "${selectedMystery.name}"?`)) {
                    deleteMystery(selectedMystery.id);
                    setSelectedMysteryId(null);
                  }
                }}
                className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Mystery Name
                </label>
                <input
                  type="text"
                  value={selectedMystery.name}
                  onChange={(e) => handleUpdate(selectedMystery.id, 'name', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                <select
                  value={selectedMystery.status}
                  onChange={(e: any) => handleUpdate(selectedMystery.id, 'status', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="planned">Planned</option>
                  <option value="introduced">Introduced</option>
                  <option value="developing">Developing</option>
                  <option value="partially_revealed">Partially Revealed</option>
                  <option value="solved">Solved</option>
                  <option value="abandoned">Abandoned</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Importance</label>
                <select
                  value={selectedMystery.importance}
                  onChange={(e: any) =>
                    handleUpdate(selectedMystery.id, 'importance', e.target.value)
                  }
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="critical">Critical</option>
                  <option value="major">Major</option>
                  <option value="minor">Minor</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Central Enigma / Question
              </label>
              <textarea
                rows={2}
                value={selectedMystery.question}
                onChange={(e) => handleUpdate(selectedMystery.id, 'question', e.target.value)}
                placeholder="The exact mystery posed to characters or readers..."
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
              />
            </div>

            {/* Chapters: Introduction & Reveal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Introduction Chapter
                </label>
                <select
                  value={selectedMystery.introductionChapterId || ''}
                  onChange={(e) =>
                    handleUpdate(
                      selectedMystery.id,
                      'introductionChapterId',
                      e.target.value || undefined
                    )
                  }
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="">Not introduced yet</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Ch. {ch.chapterNumber}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Planned Reveal Chapter
                </label>
                <select
                  value={selectedMystery.revealChapterId || ''}
                  onChange={(e) =>
                    handleUpdate(selectedMystery.id, 'revealChapterId', e.target.value || undefined)
                  }
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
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

            {/* Clues Section: Real vs Red Herrings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Real clues */}
              <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider block">
                  Known Clues (Planted)
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {selectedMystery.knownClues?.map((clue, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#12151b] text-xs text-slate-300"
                    >
                      <span className="truncate">• {clue}</span>
                      <button
                        onClick={() => removeClue('knownClues', clue)}
                        className="text-slate-500 hover:text-rose-400 p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Add real clue..."
                    value={newClue}
                    onChange={(e) => setNewClue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addClue('knownClues', newClue), setNewClue('')))}
                    className="flex-1 px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addClue('knownClues', newClue);
                      setNewClue('');
                    }}
                    className="px-2.5 py-1.5 bg-[#1e2535] text-slate-200 text-xs rounded-lg border border-[#2b354d]"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* False clues */}
              <div className="p-3.5 rounded-xl bg-[#201820] border border-[#3b242e] space-y-2">
                <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider block">
                  False Clues (Red Herrings)
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {selectedMystery.falseClues?.map((clue, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#12151b] text-xs text-slate-300"
                    >
                      <span className="truncate">• {clue}</span>
                      <button
                        onClick={() => removeClue('falseClues', clue)}
                        className="text-slate-500 hover:text-rose-400 p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Add red herring clue..."
                    value={newFalseClue}
                    onChange={(e) => setNewFalseClue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addClue('falseClues', newFalseClue), setNewFalseClue('')))}
                    className="flex-1 px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addClue('falseClues', newFalseClue);
                      setNewFalseClue('');
                    }}
                    className="px-2.5 py-1.5 bg-[#1e2535] text-slate-200 text-xs rounded-lg border border-[#2b354d]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Suspected vs Actual Explanation */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Suspected / Working Explanation (What characters currently theorize)
                </label>
                <textarea
                  rows={2}
                  value={selectedMystery.suspectedExplanation}
                  onChange={(e) =>
                    handleUpdate(selectedMystery.id, 'suspectedExplanation', e.target.value)
                  }
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              {/* SPOILER PROTECTED SECTION */}
              <div className="p-4 rounded-xl bg-[#1c1824] border border-[#372848] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <EyeOff className="w-3.5 h-3.5 text-purple-400" />
                    Actual Truth / Master Solution (Author Only)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {revealSpoilers ? 'UNMASKED' : 'CONCEALED'}
                  </span>
                </div>

                {revealSpoilers ? (
                  <textarea
                    rows={3}
                    value={selectedMystery.actualExplanation}
                    onChange={(e) =>
                      handleUpdate(selectedMystery.id, 'actualExplanation', e.target.value)
                    }
                    placeholder="The true explanation of the enigma..."
                    className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
                  />
                ) : (
                  <div
                    onClick={() => setRevealSpoilers(true)}
                    className="py-6 px-4 text-center rounded-lg bg-[#12151b]/80 border border-[#2b223b] cursor-pointer hover:bg-[#151722] transition-colors"
                  >
                    <p className="text-xs text-slate-400">
                      Answer is hidden while drafting. Click to reveal spoilers.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center text-slate-500">
            Select a mystery to inspect clues and solutions.
          </div>
        )}
      </div>

      {/* New Mystery Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Add Novel Mystery</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Mystery Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Sealed Ledger"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Question *</label>
                <input
                  type="text"
                  required
                  placeholder="What question drives this mystery?"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Actual Explanation (Spoilers)
                </label>
                <textarea
                  rows={2}
                  placeholder="The real answer..."
                  value={newActual}
                  onChange={(e) => setNewActual(e.target.value)}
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
                  Create Mystery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
