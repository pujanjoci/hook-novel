'use client';

import React, { useState } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { Faction } from '@/types/novel';
import { Flag, Plus, Trash2, Edit, Shield, ArrowRight, Swords, Handshake, Users } from 'lucide-react';

export default function FactionsPage() {
  const { data, projectId, createFaction, updateFaction, deleteFaction } = useProject();
  const { factions, characters } = data;

  const [selectedFactionId, setSelectedFactionId] = useState<string>(factions[0]?.id || '');
  const [showNewModal, setShowNewModal] = useState(false);

  // New faction modal form
  const [newName, setNewName] = useState('');
  const [newIdeology, setNewIdeology] = useState('');
  const [newGoals, setNewGoals] = useState('');

  const selectedFaction = factions.find((f) => f.id === selectedFactionId) || factions[0];

  const handleUpdate = (field: string, val: any) => {
    if (!selectedFaction) return;
    updateFaction(selectedFaction.id, { [field]: val });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createFaction({
      name: newName.trim(),
      ideology: newIdeology.trim(),
      goals: newGoals.trim(),
      territory: '',
      strength: 'Influential',
      resources: '',
      allyIds: [],
      enemyIds: [],
      neutralIds: [],
      secrets: '',
    });
    setSelectedFactionId(created.id);
    setShowNewModal(false);
    setNewName('');
    setNewIdeology('');
    setNewGoals('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Flag className="w-5 sm:w-6 h-5 sm:h-6 text-purple-400" />
            Story Factions & Power Blocs
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track competing socio-political factions, ideological motives, territories, and inter-faction hostility.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Faction
        </button>
      </div>

      {factions.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Flag className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">No factions created</h3>
          <p className="text-xs text-slate-500">
            Define competing groups with conflicting ideologies driving your narrative friction.
          </p>
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-medium"
          >
            + Create First Faction
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Faction Selector */}
          <div className="space-y-2 lg:col-span-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
              Active Factions ({factions.length})
            </span>
            {factions.map((f) => {
              const isSelected = f.id === selectedFaction?.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedFactionId(f.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1e1a2c] border-purple-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs truncate">{f.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#2b243d] text-purple-300 font-mono">
                      {f.strength}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-1">
                    {f.ideology || 'No ideology set'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Faction Detail Dossier */}
          {selectedFaction && (
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-100">{selectedFaction.name}</h2>
                  <button
                    onClick={() => {
                      if (confirm(`Delete faction ${selectedFaction.name}?`)) {
                        deleteFaction(selectedFaction.id);
                      }
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Faction Name
                    </label>
                    <input
                      type="text"
                      value={selectedFaction.name}
                      onChange={(e) => handleUpdate('name', e.target.value)}
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Influence / Strength
                    </label>
                    <select
                      value={selectedFaction.strength}
                      onChange={(e: any) => handleUpdate('strength', e.target.value)}
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="Minor">Minor</option>
                      <option value="Influential">Influential</option>
                      <option value="Dominant">Dominant</option>
                      <option value="Colossal">Colossal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Faction Leader
                    </label>
                    <select
                      value={selectedFaction.leaderId || ''}
                      onChange={(e) => handleUpdate('leaderId', e.target.value || undefined)}
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Driving Ideology & Philosophy
                  </label>
                  <textarea
                    rows={2}
                    value={selectedFaction.ideology}
                    onChange={(e) => handleUpdate('ideology', e.target.value)}
                    placeholder="Core belief system or dogma..."
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Primary Goals in the Story
                  </label>
                  <textarea
                    rows={2}
                    value={selectedFaction.goals}
                    onChange={(e) => handleUpdate('goals', e.target.value)}
                    placeholder="What specific victories or resources do they seek?"
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Territory</label>
                    <input
                      type="text"
                      value={selectedFaction.territory}
                      onChange={(e) => handleUpdate('territory', e.target.value)}
                      placeholder="e.g. Lower Docks, Parliament Promenade..."
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Resources</label>
                    <input
                      type="text"
                      value={selectedFaction.resources}
                      onChange={(e) => handleUpdate('resources', e.target.value)}
                      placeholder="e.g. Smuggling fleet, parliamentary vetoes..."
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Faction Secrets & Hidden Vulnerabilities
                  </label>
                  <textarea
                    rows={2}
                    value={selectedFaction.secrets}
                    onChange={(e) => handleUpdate('secrets', e.target.value)}
                    placeholder="Weaknesses or concealed scandals..."
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Faction Relationship Matrix */}
              <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-purple-400">
                  Faction Diplomatic Matrix
                </h3>
                <div className="space-y-2">
                  {factions
                    .filter((f) => f.id !== selectedFaction.id)
                    .map((other) => {
                      const isEnemy = selectedFaction.enemyIds?.includes(other.id);
                      const isAlly = selectedFaction.allyIds?.includes(other.id);

                      return (
                        <div
                          key={other.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#171b24] border border-[#242c3d] text-xs"
                        >
                          <div>
                            <span className="font-semibold text-slate-200">{other.name}</span>
                            <span className="text-slate-500 ml-2">({other.strength})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                const currentAllies = selectedFaction.allyIds || [];
                                const currentEnemies = selectedFaction.enemyIds || [];
                                if (isAlly) {
                                  handleUpdate('allyIds', currentAllies.filter((id) => id !== other.id));
                                } else {
                                  handleUpdate('allyIds', [...currentAllies, other.id]);
                                  handleUpdate('enemyIds', currentEnemies.filter((id) => id !== other.id));
                                }
                              }}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1 transition-colors ${
                                isAlly
                                  ? 'bg-blue-600 text-white border-blue-500'
                                  : 'bg-[#181d27] border-[#293245] text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <Handshake className="w-3 h-3" />
                              Ally
                            </button>

                            <button
                              onClick={() => {
                                const currentAllies = selectedFaction.allyIds || [];
                                const currentEnemies = selectedFaction.enemyIds || [];
                                if (isEnemy) {
                                  handleUpdate('enemyIds', currentEnemies.filter((id) => id !== other.id));
                                } else {
                                  handleUpdate('enemyIds', [...currentEnemies, other.id]);
                                  handleUpdate('allyIds', currentAllies.filter((id) => id !== other.id));
                                }
                              }}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1 transition-colors ${
                                isEnemy
                                  ? 'bg-rose-600 text-white border-rose-500'
                                  : 'bg-[#181d27] border-[#293245] text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <Swords className="w-3 h-3" />
                              Enemy
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Faction Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Create New Faction</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Iron Vanguard"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Ideology</label>
                <input
                  type="text"
                  placeholder="e.g. Absolute imperial stability at any human cost"
                  value={newIdeology}
                  onChange={(e) => setNewIdeology(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Goals</label>
                <input
                  type="text"
                  placeholder="e.g. Purge illegal aether contraband from the docks"
                  value={newGoals}
                  onChange={(e) => setNewGoals(e.target.value)}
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
