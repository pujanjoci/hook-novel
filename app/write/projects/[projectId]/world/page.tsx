'use client';

import React from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { Globe, BookOpen, Compass, Shield, Cpu, Sparkles, Church, History } from 'lucide-react';

export default function WorldBuildingPage() {
  const { data, updateWorldOverview } = useProject();
  const { worldOverview } = data;

  const handleChange = (field: string, val: string) => {
    updateWorldOverview({ [field]: val });
  };

  const sections = [
    {
      field: 'history',
      label: 'Deep History & Epochs',
      icon: History,
      placeholder: 'Ancient wars, catastrophes, geological epochs, and historic treaties...',
    },
    {
      field: 'geography',
      label: 'Geography & Biomes',
      icon: Compass,
      placeholder: 'Continents, mountain barriers, river basins, ocean routes, climate...',
    },
    {
      field: 'countries',
      label: 'Nations, Empires & Kingdoms',
      icon: Globe,
      placeholder: 'Major geopolitical entities, state forms, crown jurisdictions...',
    },
    {
      field: 'cities',
      label: 'Key Cities & Settlements',
      icon: BookOpen,
      placeholder: 'Capital metropolises, industrial centers, border fortresses...',
    },
    {
      field: 'cultures',
      label: 'Cultures & Social Classes',
      icon: Sparkles,
      placeholder: 'Social stratification, daily customs, prejudices, Victorian etiquette...',
    },
    {
      field: 'technology',
      label: 'Technology & Industry',
      icon: Cpu,
      placeholder: 'Steam hydraulics, acoustic telegraphs, manufacturing advancements...',
    },
    {
      field: 'supernaturalRules',
      label: 'Supernatural / Metaphysical Laws',
      icon: Sparkles,
      placeholder: 'Aether physics, dimensional tension, how reality holds together...',
    },
    {
      field: 'religionBeliefs',
      label: 'Religions, Dogma & Cults',
      icon: Church,
      placeholder: 'Dominant churches, orthodoxies, heresies, popular folklore superstitions...',
    },
    {
      field: 'importantEvents',
      label: 'Catalytic Historic Incidents',
      icon: History,
      placeholder: 'The Ash-Fall Quake, Great Rebellions, Solstice events...',
    },
  ];

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Globe className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Worldbuilding & Setting Architecture
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Build the deep historical bedrock, geography, cultural norms, and technological level of your novel.
          </p>
        </div>
      </div>

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const val = (worldOverview as any)?.[sec.field] || '';

          return (
            <div
              key={sec.field}
              className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                <Icon className="w-4 h-4" />
                <span>{sec.label}</span>
              </div>
              <textarea
                rows={4}
                value={val}
                onChange={(e) => handleChange(sec.field, e.target.value)}
                placeholder={sec.placeholder}
                className="w-full px-3 py-2.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed font-sans"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
