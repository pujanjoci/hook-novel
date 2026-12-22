'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Organization, HierarchyNode } from '@/types/novel';
import {
  Shield,
  Plus,
  Trash2,
  Edit,
  Users,
  ChevronDown,
  ArrowRight,
  EyeOff,
  Globe,
  Building,
} from 'lucide-react';

export default function OrganizationsPage() {
  const {
    data,
    projectId,
    createOrganization,
    updateOrganization,
    deleteOrganization,
  } = useProject();
  const { organizations, characters } = data;

  const [selectedOrgId, setSelectedOrgId] = useState<string>(organizations[0]?.id || '');
  const [isEditing, setIsEditing] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  // New org modal state
  const [newName, setNewName] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [newPublic, setNewPublic] = useState('');
  const [newSecret, setNewSecret] = useState('');

  // Selected organization
  const selectedOrg = organizations.find((o) => o.id === selectedOrgId) || organizations[0];

  const handleUpdate = (field: string, val: any) => {
    if (!selectedOrg) return;
    updateOrganization(selectedOrg.id, { [field]: val });
  };

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createOrganization({
      name: newName.trim(),
      symbol: '',
      motto: '',
      purpose: newPurpose.trim(),
      publicIdentity: newPublic.trim(),
      secretIdentity: newSecret.trim(),
      memberIds: [],
      hierarchy: [
        { title: 'Supreme Council', characterIds: [] },
        { title: 'Field Commanders', characterIds: [] },
        { title: 'Agents & Operatives', characterIds: [] },
      ],
      resources: '',
      territory: '',
      allyIds: [],
      enemyIds: [],
      secrets: '',
      history: '',
    });
    setSelectedOrgId(created.id);
    setShowNewModal(false);
    setNewName('');
    setNewPurpose('');
    setNewPublic('');
    setNewSecret('');
  };

  const addHierarchyRank = () => {
    if (!selectedOrg) return;
    const rankTitle = prompt('Enter title for new hierarchy tier:');
    if (!rankTitle) return;
    const current = selectedOrg.hierarchy || [];
    handleUpdate('hierarchy', [...current, { title: rankTitle, characterIds: [] }]);
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Shield className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Organizations & Secret Orders
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Database of clandestine brotherhoods, state agencies, guild structures, internal hierarchies, and resources.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Organization
        </button>
      </div>

      {organizations.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Shield className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">No organizations created</h3>
          <p className="text-xs text-slate-500">
            Establish your novel’s secret orders, military divisions, or criminal syndicates.
          </p>
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-medium"
          >
            + Create First Organization
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Organizations Selector List */}
          <div className="space-y-2 lg:col-span-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
              Registered Organizations ({organizations.length})
            </span>
            {organizations.map((org) => {
              const isSelected = org.id === selectedOrg?.id;
              return (
                <div
                  key={org.id}
                  onClick={() => setSelectedOrgId(org.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1a2233] border-blue-500/50 text-white'
                      : 'bg-[#13161c] border-[#222733] text-slate-300 hover:bg-[#181d26]'
                  }`}
                >
                  <div className="font-semibold text-xs truncate">{org.name}</div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {org.publicIdentity || org.purpose || 'No description'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Organization Full Dossier */}
          {selectedOrg && (
            <div className="lg:col-span-3 space-y-6">
              {/* Header card */}
              <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">{selectedOrg.name}</h2>
                    {selectedOrg.motto && (
                      <p className="text-xs text-blue-400/90 italic mt-0.5">
                        &ldquo;{selectedOrg.motto}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (confirm(`Delete organization ${selectedOrg.name}?`)) {
                          deleteOrganization(selectedOrg.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 text-xs transition-colors"
                      title="Delete organization"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Organization Name
                    </label>
                    <input
                      type="text"
                      value={selectedOrg.name}
                      onChange={(e) => handleUpdate('name', e.target.value)}
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Motto / Slogan
                    </label>
                    <input
                      type="text"
                      value={selectedOrg.motto}
                      onChange={(e) => handleUpdate('motto', e.target.value)}
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Insignia & Symbol
                    </label>
                    <input
                      type="text"
                      value={selectedOrg.symbol}
                      onChange={(e) => handleUpdate('symbol', e.target.value)}
                      placeholder="e.g. Eclipsed moon with thread..."
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Primary Leader
                    </label>
                    <select
                      value={selectedOrg.leaderId || ''}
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

                {/* Public vs Secret Identities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                    <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider block">
                      Public Identity (How the world perceives them)
                    </span>
                    <textarea
                      rows={3}
                      value={selectedOrg.publicIdentity}
                      onChange={(e) => handleUpdate('publicIdentity', e.target.value)}
                      className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1a1724] border border-[#3b2d4f] space-y-1.5">
                    <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider block flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5" />
                      Secret Reality (The hidden truth)
                    </span>
                    <textarea
                      rows={3}
                      value={selectedOrg.secretIdentity}
                      onChange={(e) => handleUpdate('secretIdentity', e.target.value)}
                      className="w-full px-3 py-2 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Hierarchy View (Arbitrary structure) */}
              <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-blue-400">
                      Organization Hierarchy
                    </h3>
                    <p className="text-xs text-slate-500">
                      Chain of command and operational echelons from founder to recruits.
                    </p>
                  </div>
                  <button
                    onClick={addHierarchyRank}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#1b2230] hover:bg-[#232c3f] text-slate-200 rounded-lg text-xs border border-[#2b364d]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Tier
                  </button>
                </div>

                {/* Flow Visualizer */}
                <div className="space-y-3 py-2 max-w-xl mx-auto">
                  {selectedOrg.hierarchy?.map((rank, idx) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="w-full p-3.5 rounded-xl bg-[#171b24] border border-[#252d3e] text-center shadow-sm">
                        <div className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                          {rank.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {characters
                            .filter((c) => c.organizationId === selectedOrg.id)
                            .slice(0, 3)
                            .map((c) => c.name)
                            .join(', ') || 'No personnel assigned'}
                        </div>
                      </div>
                      {idx < (selectedOrg.hierarchy?.length || 0) - 1 && (
                        <div className="h-6 w-0.5 bg-blue-500/40 my-1" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Resources, Territory, Secrets & History */}
              <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-blue-400">
                  Assets, Territory & Classified History
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Resources & Arsenal
                    </label>
                    <textarea
                      rows={2}
                      value={selectedOrg.resources}
                      onChange={(e) => handleUpdate('resources', e.target.value)}
                      placeholder="Bearer bonds, safehouse network, forbidden scrolls..."
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Territory & Strongholds
                    </label>
                    <textarea
                      rows={2}
                      value={selectedOrg.territory}
                      onChange={(e) => handleUpdate('territory', e.target.value)}
                      placeholder="Subterranean sewers, Grand Library vaults..."
                      className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Classified Secrets
                  </label>
                  <textarea
                    rows={2}
                    value={selectedOrg.secrets}
                    onChange={(e) => handleUpdate('secrets', e.target.value)}
                    placeholder="Things only the highest echelons know..."
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Founding History
                  </label>
                  <textarea
                    rows={3}
                    value={selectedOrg.history}
                    onChange={(e) => handleUpdate('history', e.target.value)}
                    placeholder="When and why was this organization founded?"
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Organization Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Create New Organization</h3>
            <form onSubmit={handleCreateOrg} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Silver Syndicate"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Public Façade</label>
                <input
                  type="text"
                  placeholder="e.g. High society philanthropic club"
                  value={newPublic}
                  onChange={(e) => setNewPublic(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Secret Reality
                </label>
                <input
                  type="text"
                  placeholder="e.g. Covert illegal relic smugglers"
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
