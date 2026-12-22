'use client';

import React, { useState } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { LoreEntry } from '@/types/novel';
import { Scroll, Plus, Trash2, Eye, EyeOff, Users, Flag, HelpCircle } from 'lucide-react';

export default function LorePage() {
  const { data, createLore, updateLore, deleteLore } = useProject();
  const { lore, characters, factions, mysteries, chapters } = data;

  const [selectedLoreId, setSelectedLoreId] = useState<string | null>(lore[0]?.id || null);
  const [showNewModal, setShowNewModal] = useState(false);

  // New lore modal
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Historical Event');
  const [newPublic, setNewPublic] = useState('');
  const [newSecret, setNewSecret] = useState('');

  const selectedEntry = lore.find((l) => l.id === selectedLoreId);

  const handleUpdate = (loreId: string, field: string, val: any) => {
    updateLore(loreId, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createLore({
      title: newTitle.trim(),
      category: newCategory.trim(),
      description: '',
      publicKnowledge: newPublic.trim(),
      characterKnowledge: '',
      secretTruth: newSecret.trim(),
      relatedCharacterIds: [],
      relatedFactionIds: [],
      relatedMysteryIds: [],
    });
    setSelectedLoreId(created.id);
    setShowNewModal(false);
    setNewTitle('');
    setNewPublic('');
    setNewSecret('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Scroll className="w-5 sm:w-6 h-5 sm:h-6 text-amber-400" />
            Lore Database & Information Asymmetry
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Map what the public believes, what specific characters know, and the classified secret truth.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Lore Entry
        </button>
      </div>

      {lore.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Scroll className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">No lore entries documented</h3>
          <p className="text-xs text-slate-500">
            Document historical myths, ancient relics, and taboo secrets driving narrative tension.
          </p>
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-medium"
          >
            + Create First Lore Entry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Lore Entries */}
          <div className="space-y-2 lg:col-span-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
              Recorded Lore ({lore.length})
            </span>
            {lore.map((entry) => {
              const isSelected = entry.id === selectedEntry?.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedLoreId(entry.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#221d26] border-amber-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs truncate">{entry.title}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#312635] text-amber-300 font-mono">
                      {entry.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">
                    {entry.publicKnowledge || 'No public summary'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Lore Detail & Asymmetry Dossier */}
          {selectedEntry && (
            <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{selectedEntry.title}</h2>
                  <span className="text-xs text-amber-400">{selectedEntry.category}</span>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Delete lore entry "${selectedEntry.title}"?`)) {
                      deleteLore(selectedEntry.id);
                      setSelectedLoreId(null);
                    }
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Title</label>
                  <input
                    type="text"
                    value={selectedEntry.title}
                    onChange={(e) => handleUpdate(selectedEntry.id, 'title', e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                  <input
                    type="text"
                    value={selectedEntry.category}
                    onChange={(e) => handleUpdate(selectedEntry.id, 'category', e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Three-tier Information Asymmetry Section */}
              <div className="space-y-4">
                {/* 1. Public Knowledge */}
                <div className="p-4 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                    Public Knowledge (What commoners & imperial citizens believe)
                  </span>
                  <textarea
                    rows={2}
                    value={selectedEntry.publicKnowledge}
                    onChange={(e) =>
                      handleUpdate(selectedEntry.id, 'publicKnowledge', e.target.value)
                    }
                    className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 2. Character Knowledge */}
                <div className="p-4 rounded-xl bg-[#1d1b28] border border-[#302a45] space-y-1.5">
                  <span className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    Character Perspective (What key scholars or protagonists know)
                  </span>
                  <textarea
                    rows={2}
                    value={selectedEntry.characterKnowledge}
                    onChange={(e) =>
                      handleUpdate(selectedEntry.id, 'characterKnowledge', e.target.value)
                    }
                    className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 3. Secret Truth */}
                <div className="p-4 rounded-xl bg-[#20171d] border border-[#402633] space-y-1.5">
                  <span className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                    <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                    Secret Truth (The objective reality concealed from the world)
                  </span>
                  <textarea
                    rows={3}
                    value={selectedEntry.secretTruth}
                    onChange={(e) => handleUpdate(selectedEntry.id, 'secretTruth', e.target.value)}
                    className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Reveal chapter */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  First Reveal Chapter in Novel
                </label>
                <select
                  value={selectedEntry.firstRevealChapterId || ''}
                  onChange={(e) =>
                    handleUpdate(selectedEntry.id, 'firstRevealChapterId', e.target.value || undefined)
                  }
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="">Not yet revealed</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Ch. {ch.chapterNumber}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Lore Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Add Lore Record</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The First Lexicon"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Esoteric Relic"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Public Knowledge
                </label>
                <textarea
                  rows={2}
                  placeholder="What is the common rumor or official record?"
                  value={newPublic}
                  onChange={(e) => setNewPublic(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Secret Truth</label>
                <textarea
                  rows={2}
                  placeholder="The actual truth..."
                  value={newSecret}
                  onChange={(e) => setNewSecret(e.target.value)}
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
                  Save Lore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
