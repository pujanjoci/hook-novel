'use client';

import React from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import {
  UserCheck,
  Zap,
  BookOpen,
  Heart,
  Smile,
  Target,
  Shield,
  Plus,
  Milestone,
} from 'lucide-react';

export default function ProtagonistJourneyPage() {
  const { data, projectId, updateProgressionSnapshot, createProgressionSnapshot } = useProject();
  const { arcs, characters, progressionSnapshots } = data;

  const protagonist = characters.find((c) => c.role === 'protagonist') || characters[0];
  const sortedArcs = [...arcs].sort((a, b) => a.arcNumber - b.arcNumber);

  const protoSnapshots = progressionSnapshots.filter((s) => s.entityType === 'protagonist');

  const handleUpdate = (snapId: string, field: string, val: string) => {
    updateProgressionSnapshot(snapId, { [field]: val });
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <UserCheck className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Protagonist Journey & Evolution Ladder
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tracking the transformation of {protagonist?.name || 'the protagonist'} in power, knowledge, relationships, emotional state, and beliefs.
          </p>
        </div>

        {protagonist && (
          <Link
            href={`/write/projects/${projectId}/characters/${protagonist.id}`}
            className="text-xs text-blue-400 hover:underline"
          >
            View Protagonist Dossier →
          </Link>
        )}
      </div>

      {/* Evolution Stepper Cards across Arcs */}
      {!protagonist ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <UserCheck className="w-8 h-8 text-blue-400 mx-auto opacity-70" />
          <h3 className="text-sm font-semibold text-slate-200">No protagonist designated yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create a character with the &ldquo;Protagonist&rdquo; role to track their emotional, power, and psychological journey across arcs.
          </p>
          <Link
            href={`/write/projects/${projectId}/characters`}
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Create Protagonist →
          </Link>
        </div>
      ) : sortedArcs.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Milestone className="w-8 h-8 text-emerald-400 mx-auto opacity-70" />
          <h3 className="text-sm font-semibold text-slate-200">No story arcs defined yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Plan story arcs to map {protagonist.name}&rsquo;s transformation from chapter to chapter.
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
          let snap = protoSnapshots.find((s) => s.arcId === arc.id);

          return (
            <div
              key={arc.id}
              className="bg-[#13161c] border border-[#222733] hover:border-[#2e374d] rounded-2xl p-6 space-y-5 transition-colors"
            >
              {/* Arc Milestone Banner */}
              <div className="flex items-center justify-between border-b border-[#1f2533] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 font-bold text-xs flex items-center justify-center font-mono">
                    {arc.arcNumber}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-100">
                      Arc {arc.arcNumber}: {arc.title}
                    </h3>
                    <span className="text-[11px] text-slate-500 uppercase">{arc.status}</span>
                  </div>
                </div>

                <span className="text-xs text-blue-400 font-medium">Stage {idx + 1} of {sortedArcs.length}</span>
              </div>

              {/* Grid of Key Transformation Vectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {/* 1. Power Level */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-amber-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    Power Level / Mastery
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.powerLevelOrInfluence || ''}
                    onChange={(e) => {
                      if (!snap) {
                        snap = createProgressionSnapshot({
                          arcId: arc.id,
                          entityType: 'protagonist',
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
                    placeholder="e.g. Tier 1 — Thread-Seeker (10m range, ocular fatigue)..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 2. Knowledge & Perception */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-blue-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    World Knowledge & Secrets
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.knowledgeOrTech || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'knowledgeOrTech', e.target.value);
                    }}
                    placeholder="What truths about the world does the protagonist grasp now?"
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 3. Relationships & Allies */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-rose-400 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5" />
                    Allies & Relationship Network
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.relationshipsOrAllies || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'relationshipsOrAllies', e.target.value);
                    }}
                    placeholder="Who do they trust, fear, or manipulate?"
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 4. Emotional State */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-purple-400 flex items-center gap-1.5">
                    <Smile className="w-3.5 h-3.5" />
                    Emotional & Psychological State
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.emotionalStateOrReputation || ''}
                    onChange={(e) => {
                      if (snap)
                        handleUpdate(snap.id, 'emotionalStateOrReputation', e.target.value);
                    }}
                    placeholder="Paranoid, confident, remorseful, detached..."
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 5. Active Goals */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-emerald-400 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    Driving Goal in This Arc
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.goalsOrTerritory || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'goalsOrTerritory', e.target.value);
                    }}
                    placeholder="What concrete objective are they pursuing?"
                    className="w-full px-2.5 py-1.5 bg-[#12151b] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 6. Beliefs & Core Lie */}
                <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#242c3d] space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-indigo-400 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    Guiding Beliefs & Philosophy
                  </span>
                  <textarea
                    rows={2}
                    value={snap?.beliefsOrResources || ''}
                    onChange={(e) => {
                      if (snap) handleUpdate(snap.id, 'beliefsOrResources', e.target.value);
                    }}
                    placeholder="What moral rules do they follow or break?"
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
