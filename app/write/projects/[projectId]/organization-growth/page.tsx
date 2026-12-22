'use client';

import React from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import {
  Building2,
  Users,
  MapPin,
  TrendingUp,
  Shield,
  Coins,
  Cpu,
  Sparkles,
  Milestone,
} from 'lucide-react';

export default function OrganizationGrowthPage() {
  const { data, projectId, updateProgressionSnapshot, createProgressionSnapshot } = useProject();
  const { arcs, organizations, progressionSnapshots } = data;

  const mainOrg = organizations[0];
  const sortedArcs = [...arcs].sort((a, b) => a.arcNumber - b.arcNumber);
  const orgSnapshots = progressionSnapshots.filter((s) => s.entityType === 'organization');

  const handleUpdate = (snapId: string, field: string, val: string) => {
    updateProgressionSnapshot(snapId, { [field]: val });
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Building2 className="w-5 sm:w-6 h-5 sm:h-6 text-purple-400" />
            Organization Growth & Evolution
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track how {mainOrg?.name || 'the organization'} scales from whispered rumor to dominant power across arcs.
          </p>
        </div>

        <Link
          href={`/write/projects/${projectId}/organizations`}
          className="text-xs text-blue-400 hover:underline"
        >
          View Organizations Database →
        </Link>
      </div>

      {/* Stepper Cards */}
      {organizations.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Building2 className="w-8 h-8 text-purple-400 mx-auto opacity-70" />
          <h3 className="text-sm font-semibold text-slate-200">No organizations created yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create an organization to track its membership, territory, and political influence growth across story arcs.
          </p>
          <Link
            href={`/write/projects/${projectId}/organizations`}
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Create Organization →
          </Link>
        </div>
      ) : sortedArcs.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Milestone className="w-8 h-8 text-emerald-400 mx-auto opacity-70" />
          <h3 className="text-sm font-semibold text-slate-200">No story arcs defined yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Plan story arcs to chart how your organization evolves from humble beginnings to major faction.
          </p>
          <Link
            href={`/write/projects/${projectId}/arcs`}
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Plan First Arc →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedArcs.map((arc, idx) => {
          let snap = orgSnapshots.find((s) => s.arcId === arc.id);

          return (
            <div
              key={arc.id}
              className="bg-[#13161c] border border-[#222733] hover:border-[#2e374d] rounded-2xl p-6 space-y-5 transition-colors"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#1f2533] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-purple-600/20 text-purple-400 font-bold text-xs flex items-center justify-center font-mono">
                    {arc.arcNumber}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-100">
                      Arc {arc.arcNumber}: {arc.title}
                    </h3>
                    <span className="text-[11px] text-slate-500 uppercase">{arc.status}</span>
                  </div>
                </div>

                <span className="text-xs text-purple-400 font-medium">Stage {idx + 1} of {sortedArcs.length}</span>
              </div>

              {/* Grid of Vectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {/* 1. Members & Operatives */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-blue-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Personnel & Size
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.powerLevelOrInfluence || ''}
                    onChange={(e) => {
                      if (!snap) {
                        snap = createProgressionSnapshot({
                          arcId: arc.id,
                          entityType: 'organization',
                          stageName: `Arc ${arc.arcNumber}`,
                          powerLevelOrInfluence: e.target.value,
                          knowledgeOrTech: '',
                          relationshipsOrAllies: '',
                          emotionalStateOrReputation: '',
                          goalsOrTerritory: '',
                          beliefsOrResources: '',
                          notes: '',
                        });
                      } else {
                        handleUpdate(snap.id, 'powerLevelOrInfluence', e.target.value);
                      }
                    }}
                    placeholder="e.g. 1 active weaver, 2 underworld proxies..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 2. Territory & Strongholds */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-emerald-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Territory & Bases
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.goalsOrTerritory || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'goalsOrTerritory', e.target.value);
                    }}
                    placeholder="e.g. Single library basement vault → 12 dock safehouses..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 3. Resources & Treasury */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-amber-400 flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5" />
                    Treasury & Wealth
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.beliefsOrResources || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'beliefsOrResources', e.target.value);
                    }}
                    placeholder="e.g. Forged seals → 50,000 sovereigns & void crystal caches..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 4. Tech & Esoteric Knowledge */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-purple-400 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    Technology & Esoteric Lore
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.knowledgeOrTech || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'knowledgeOrTech', e.target.value);
                    }}
                    placeholder="e.g. Acoustic frequency detectors, strand relays..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 5. Reputation & Public Fear */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-rose-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Public Reputation & Fear
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.emotionalStateOrReputation || ''}
                    onChange={(e) => {
                      if (snap)
                        handleUpdate(snap.id, 'emotionalStateOrReputation', e.target.value);
                    }}
                    placeholder="e.g. Mythical bogeyman → Tier-One high treason threat..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 6. Strategic Allies & Enemies */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-indigo-400 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    Diplomatic Standing
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.relationshipsOrAllies || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'relationshipsOrAllies', e.target.value);
                    }}
                    placeholder="e.g. Hunted by Wardens, funded indirectly by Luminary Council..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
