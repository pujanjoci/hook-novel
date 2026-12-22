'use client';

import React, { useState } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { BookOpen, Check, Plus, X } from 'lucide-react';

export default function StoryOverviewPage() {
  const { data, updateProject } = useProject();
  const { project } = data;

  const [newTheme, setNewTheme] = useState('');

  const handleChange = (field: string, value: any) => {
    updateProject({ [field]: value });
  };

  const handleAddTheme = () => {
    if (!newTheme.trim()) return;
    const currentThemes = project.themes || [];
    if (!currentThemes.includes(newTheme.trim())) {
      updateProject({ themes: [...currentThemes, newTheme.trim()] });
    }
    setNewTheme('');
  };

  const handleRemoveTheme = (themeToRemove: string) => {
    const currentThemes = project.themes || [];
    updateProject({ themes: currentThemes.filter((t) => t !== themeToRemove) });
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <BookOpen className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Story Overview & Bible Foundation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Fundamental architectural definitions, genre bounds, thematic pillars, and narrative questions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Metadata Card */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-blue-400">
            Identity & Target Scope
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Novel Title</label>
            <input
              type="text"
              value={project.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Subtitle / Tagline</label>
            <input
              type="text"
              value={project.subtitle}
              onChange={(e) => handleChange('subtitle', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-300 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Genre</label>
              <input
                type="text"
                value={project.genre}
                onChange={(e) => handleChange('genre', e.target.value)}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Tone</label>
              <input
                type="text"
                value={project.tone}
                onChange={(e) => handleChange('tone', e.target.value)}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Word Count</label>
              <input
                type="number"
                value={project.targetWordCount || 100000}
                onChange={(e) => handleChange('targetWordCount', Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Chapters</label>
              <input
                type="number"
                value={project.targetChapters || 50}
                onChange={(e) => handleChange('targetChapters', Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Themes Tags */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Core Themes
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {project.themes?.map((theme) => (
                <span
                  key={theme}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-[#1f2637] border border-[#2d374d] text-slate-200"
                >
                  {theme}
                  <button
                    onClick={() => handleRemoveTheme(theme)}
                    className="text-slate-400 hover:text-slate-200 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Add theme (e.g. Identity, Sacrificial Love)..."
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTheme())}
                className="flex-1 px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddTheme}
                className="px-3 py-1.5 bg-[#1f2637] hover:bg-[#283248] text-slate-200 text-xs rounded-lg border border-[#2d374d] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Narrative Pitches */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-blue-400">
            Narrative Angles & Elevator Pitches
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Logline (1-2 sentences summarizing the core journey)
            </label>
            <textarea
              rows={3}
              value={project.logline}
              onChange={(e) => handleChange('logline', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Elevator Pitch</label>
            <textarea
              rows={3}
              value={project.elevatorPitch}
              onChange={(e) => handleChange('elevatorPitch', e.target.value)}
              placeholder="e.g. X meets Y: high-concept hook for readers and publishers..."
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              One-Sentence Premise
            </label>
            <input
              type="text"
              value={project.premise}
              onChange={(e) => handleChange('premise', e.target.value)}
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Dramatic Engine Card */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-5">
        <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider text-[11px] text-blue-400">
          Dramatic Engine & Climax Vision
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Core Conflict</label>
            <textarea
              rows={3}
              value={project.coreConflict}
              onChange={(e) => handleChange('coreConflict', e.target.value)}
              placeholder="What unstoppable force collides with what immovable object?"
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Central Question</label>
            <textarea
              rows={3}
              value={project.centralQuestion}
              onChange={(e) => handleChange('centralQuestion', e.target.value)}
              placeholder="The philosophical or moral inquiry tested throughout the novel..."
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Ending Concept</label>
            <textarea
              rows={3}
              value={project.endingConcept}
              onChange={(e) => handleChange('endingConcept', e.target.value)}
              placeholder="How does the story resolve? What is the final lingering image?"
              className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
