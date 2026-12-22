'use client';

import React from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { Compass, Sparkles, Check, ArrowRight, Zap, Target, ShieldAlert, Key } from 'lucide-react';

export default function StoryConceptPage() {
  const { data, updateProject } = useProject();
  const { project } = data;

  const handleChange = (field: string, val: string) => {
    updateProject({ [field]: val });
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Compass className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Story Concept & Core Hook
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Develop the high-concept premise, narrative hook, protagonist stakes, and the formula that makes this novel unique.
          </p>
        </div>
      </div>

      {/* Visual Story Formula Banner */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              The Story Formula
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Protagonist + Goal + Obstacle + Stakes + Unique Hook
          </span>
        </div>

        {/* Visual Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className="p-3 bg-[#181d27] border border-[#262e3f] rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-semibold text-blue-400 mb-1">1. Protagonist</span>
            <span className="font-medium text-slate-200 line-clamp-2">
              {data.characters.find((c) => c.role === 'protagonist')?.name || 'Lead Hero'}
            </span>
          </div>

          <div className="p-3 bg-[#181d27] border border-[#262e3f] rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-semibold text-emerald-400 mb-1">2. Goal</span>
            <span className="font-medium text-slate-200 line-clamp-2">
              {project.protagonistGoal || 'Prevent Collapse'}
            </span>
          </div>

          <div className="p-3 bg-[#181d27] border border-[#262e3f] rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-semibold text-rose-400 mb-1">3. Obstacle</span>
            <span className="font-medium text-slate-200 line-clamp-2">
              {project.coreConflict?.slice(0, 40) || 'Ruthless Forces'}
            </span>
          </div>

          <div className="p-3 bg-[#181d27] border border-[#262e3f] rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-semibold text-amber-400 mb-1">4. Stakes</span>
            <span className="font-medium text-slate-200 line-clamp-2">
              {project.stakes?.slice(0, 40) || 'Citywide Cataclysm'}
            </span>
          </div>

          <div className="p-3 bg-[#181d27] border border-[#262e3f] rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-semibold text-purple-400 mb-1">5. Unique Hook</span>
            <span className="font-medium text-slate-200 line-clamp-2">
              {project.whatMakesDifferent?.slice(0, 40) || 'Fabricating Orders'}
            </span>
          </div>
        </div>

        {/* Story Formula Combined Text */}
        <div className="pt-2">
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Complete Story Formula Sentence
          </label>
          <input
            type="text"
            value={project.storyFormula || ''}
            onChange={(e) => handleChange('storyFormula', e.target.value)}
            placeholder="e.g. [Protagonist] + [Goal] + [Obstacle] + [Stakes] + [Unique Hook]"
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>
      </div>

      {/* Main Premise - Large Editable Canvas */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">The Story Premise</h2>
          <span className="text-[11px] text-slate-500">Expansive world & setup narrative</span>
        </div>
        <textarea
          rows={6}
          value={project.premise}
          onChange={(e) => handleChange('premise', e.target.value)}
          placeholder="Describe the entire story premise in detail..."
          className="w-full px-4 py-3 bg-[#181c25] border border-[#2a3142] rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed font-sans"
        />
      </div>

      {/* Hook, Goal, Stakes, Mystery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Story Hook */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-blue-400">
            <Sparkles className="w-4 h-4" />
            <span>Story Hook</span>
          </div>
          <p className="text-[11px] text-slate-500">The irresistible incident that pulls the reader in Chapter 1.</p>
          <textarea
            rows={3}
            value={project.storyHook || ''}
            onChange={(e) => handleChange('storyHook', e.target.value)}
            placeholder="What happens in the opening chapter to immediately captivate the reader?"
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Protagonist Goal */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-emerald-400">
            <Target className="w-4 h-4" />
            <span>Protagonist Goal</span>
          </div>
          <p className="text-[11px] text-slate-500">What concrete objective drives their choices?</p>
          <textarea
            rows={3}
            value={project.protagonistGoal || ''}
            onChange={(e) => handleChange('protagonistGoal', e.target.value)}
            placeholder="What does the protagonist actively pursue against all odds?"
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Stakes */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-rose-400">
            <ShieldAlert className="w-4 h-4" />
            <span>High Stakes</span>
          </div>
          <p className="text-[11px] text-slate-500">What disastrous tragedy occurs if the protagonist fails?</p>
          <textarea
            rows={3}
            value={project.stakes || ''}
            onChange={(e) => handleChange('stakes', e.target.value)}
            placeholder="The catastrophic price of failure..."
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Central Mystery */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-amber-400">
            <Key className="w-4 h-4" />
            <span>Central Mystery</span>
          </div>
          <p className="text-[11px] text-slate-500">The overarching secret driving the reader forward.</p>
          <textarea
            rows={3}
            value={project.centralMystery || ''}
            onChange={(e) => handleChange('centralMystery', e.target.value)}
            placeholder="The grand secret at the core of the novel..."
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Promise & What Makes Different */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Story Promise
          </h3>
          <p className="text-[11px] text-slate-500">What tone, payoffs, and reading experience do you promise the audience?</p>
          <textarea
            rows={3}
            value={project.storyPromise || ''}
            onChange={(e) => handleChange('storyPromise', e.target.value)}
            placeholder="e.g. Masterful deception, intricate progression, high-stakes political intrigue..."
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
          />
        </div>

        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            What Makes This Story Different?
          </h3>
          <p className="text-[11px] text-slate-500">The subversion or unique angle distinguishing it from other novels in this genre.</p>
          <textarea
            rows={3}
            value={project.whatMakesDifferent || ''}
            onChange={(e) => handleChange('whatMakesDifferent', e.target.value)}
            placeholder="e.g. Instead of joining a secret order, the protagonist invents opposing fake ones..."
            className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
