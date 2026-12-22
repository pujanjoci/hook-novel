'use client';

import React from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import {
  TrendingUp,
  UserCheck,
  Building2,
  Globe,
  Swords,
  HelpCircle,
  Zap,
  ArrowRight,
  Milestone,
} from 'lucide-react';

export default function StoryProgressionPage() {
  const { data, projectId } = useProject();
  const { project, arcs, characters, organizations, powers, mysteries, progressionSnapshots } = data;

  const protagonist = characters.find((c) => c.role === 'protagonist') || characters[0];
  const sortedArcs = [...arcs].sort((a, b) => a.arcNumber - b.arcNumber);

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <TrendingUp className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Story Progression & Macro Trajectory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Answering at a glance: &ldquo;Where is my story going?&rdquo; across Past, Current, Next, and Future arcs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/write/projects/${projectId}/protagonist-journey`}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#181d27] hover:bg-[#202735] text-slate-300 border border-[#262f40] rounded-xl text-xs font-medium transition-colors"
          >
            Protagonist Journey →
          </Link>
          <Link
            href={`/write/projects/${projectId}/organization-growth`}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#181d27] hover:bg-[#202735] text-slate-300 border border-[#262f40] rounded-xl text-xs font-medium transition-colors"
          >
            Organization Growth →
          </Link>
        </div>
      </div>

      {/* Trajectory Grid */}
      {sortedArcs.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <TrendingUp className="w-8 h-8 text-blue-400 mx-auto opacity-70" />
          <h3 className="text-sm font-semibold text-slate-200">No story arcs created yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create your story arcs in the Arc Manager to visualize your macro trajectory across Past, Current, Next, and Future arcs.
          </p>
          <Link
            href={`/write/projects/${projectId}/arcs`}
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Go to Arc Manager →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedArcs.map((arc, idx) => {
          const isCurrent = arc.status === 'active';
          const isPast = arc.status === 'completed';
          const isFuture = arc.status === 'planned';

          const trajectoryLabel = isPast
            ? 'Past Arc'
            : isCurrent
            ? 'Current Arc'
            : idx === 1
            ? 'Next Arc'
            : 'Future Arc';

          // Snapshots for this arc
          const protoSnap = progressionSnapshots.find(
            (s) => s.arcId === arc.id && s.entityType === 'protagonist'
          );
          const orgSnap = progressionSnapshots.find(
            (s) => s.arcId === arc.id && s.entityType === 'organization'
          );
          const arcMysteries = mysteries.filter((m) => m.relatedArcIds?.includes(arc.id));

          return (
            <div
              key={arc.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between space-y-5 transition-all ${
                isCurrent
                  ? 'bg-[#151c2a] border-blue-500/60 shadow-xl'
                  : 'bg-[#13161c] border-[#222733] hover:border-[#2e374d]'
              }`}
            >
              <div className="space-y-4">
                {/* Arc Header Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full uppercase font-mono font-bold tracking-wider ${
                      isCurrent
                        ? 'bg-blue-500 text-white'
                        : isPast
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-[#1f2638] text-slate-400'
                    }`}
                  >
                    {trajectoryLabel}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">Arc {arc.arcNumber}</span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-100">{arc.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {arc.summary}
                  </p>
                </div>

                {/* 1. Protagonist State */}
                <div className="p-3 rounded-xl bg-[#171b24] border border-[#222733] space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    Protagonist State ({protagonist?.name})
                  </span>
                  <p className="text-xs text-slate-300">
                    {protoSnap?.powerLevelOrInfluence ||
                      (idx === 0
                        ? 'Awakening / Isolated scholar'
                        : idx === 1
                        ? 'Pattern Master / Covert mastermind'
                        : 'Sovereign Architect / Complete mastery')}
                  </p>
                </div>

                {/* 2. Organization State */}
                <div className="p-3 rounded-xl bg-[#171b24] border border-[#222733] space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    Organization State
                  </span>
                  <p className="text-xs text-slate-300">
                    {orgSnap?.powerLevelOrInfluence ||
                      (idx === 0
                        ? 'Phantom rumor of one member'
                        : idx === 1
                        ? 'Dominant dual-order chess match'
                        : 'Sovereign shield saving the metropolis')}
                  </p>
                </div>

                {/* 3. Major Conflict */}
                <div className="p-3 rounded-xl bg-[#171b24] border border-[#222733] space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    Major Conflict
                  </span>
                  <p className="text-xs text-slate-300">{arc.mainConflict || 'Pending definition'}</p>
                </div>

                {/* 4. Mysteries in this Arc */}
                <div className="p-3 rounded-xl bg-[#171b24] border border-[#222733] space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Mysteries Involved ({arcMysteries.length})
                  </span>
                  <div className="text-xs text-slate-300">
                    {arcMysteries.length > 0 ? (
                      arcMysteries.map((m) => (
                        <div key={m.id} className="truncate">
                          • {m.name} ({m.status})
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-500">None explicitly mapped</span>
                    )}
                  </div>
                </div>

                {/* 5. Climax Story Beat */}
                {arc.beats?.climax && (
                  <div className="p-3 rounded-xl bg-[#1a1725] border border-[#302340] space-y-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      Climax Target
                    </span>
                    <p className="text-xs text-slate-300 line-clamp-2">{arc.beats.climax}</p>
                  </div>
                )}
              </div>

              {/* Card Footer Link */}
              <div className="pt-3 border-t border-[#1e2330]">
                <Link
                  href={`/write/projects/${projectId}/arcs/${arc.id}`}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center justify-between"
                >
                  <span>Explore Arc Beats</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
}
