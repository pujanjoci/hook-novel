'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { TimelineEvent, TimelineCategory } from '@/types/novel';
import { Clock, Plus, Trash2, Edit, Filter, Users, MapPin, Milestone, Sparkles } from 'lucide-react';

const CATEGORY_COLORS: Record<TimelineCategory, { badge: string; text: string }> = {
  historical: { badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30', text: 'text-amber-400' },
  character: { badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30', text: 'text-blue-400' },
  organization: { badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30', text: 'text-purple-400' },
  supernatural: { badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', text: 'text-emerald-400' },
  chapter: { badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30', text: 'text-rose-400' },
};

export default function TimelinePage() {
  const { data, projectId, createTimelineEvent, updateTimelineEvent, deleteTimelineEvent } =
    useProject();
  const { timeline, characters, locations, arcs } = data;

  const [zoomLevel, setZoomLevel] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // New event form state
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCat, setNewCat] = useState<TimelineCategory>('character');
  const [newDesc, setNewDesc] = useState('');
  const [newImportance, setNewImportance] = useState<'critical' | 'major' | 'minor'>('major');

  const charMap = useMemo(() => new Map(characters.map((c) => [c.id, c.name])), [characters]);
  const locMap = useMemo(() => new Map(locations.map((l) => [l.id, l.name])), [locations]);

  // Sort timeline chronologically by order
  const sortedTimeline = useMemo(() => {
    return [...timeline].sort((a, b) => a.order - b.order);
  }, [timeline]);

  const filteredTimeline = useMemo(() => {
    if (zoomLevel === 'all') return sortedTimeline;
    return sortedTimeline.filter((t) => t.category === zoomLevel);
  }, [sortedTimeline, zoomLevel]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createTimelineEvent({
      dateOrEra: newDate.trim() || 'Epoch Unknown',
      title: newTitle.trim(),
      description: newDesc.trim(),
      characterIds: [],
      category: newCat,
      importance: newImportance,
      order: sortedTimeline.length + 1,
    });
    setShowNewModal(false);
    setNewTitle('');
    setNewDate('');
    setNewDesc('');
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Clock className="w-5 sm:w-6 h-5 sm:h-6 text-emerald-400" />
            Global Chronological Timeline
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Master chronology spanning prehistoric lore, character backstories, and in-chapter beats.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Timeline Event
        </button>
      </div>

      {/* Zoom Level Filters */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center bg-[#13161c] border border-[#222733] rounded-xl p-1 text-xs overflow-x-auto custom-scrollbar whitespace-nowrap max-w-full">
          <button
            onClick={() => setZoomLevel('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'all' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Events ({timeline.length})
          </button>
          <button
            onClick={() => setZoomLevel('historical')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'historical'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Historical
          </button>
          <button
            onClick={() => setZoomLevel('character')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'character'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Character
          </button>
          <button
            onClick={() => setZoomLevel('organization')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'organization'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Organization
          </button>
          <button
            onClick={() => setZoomLevel('supernatural')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'supernatural'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Supernatural
          </button>
          <button
            onClick={() => setZoomLevel('chapter')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              zoomLevel === 'chapter'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Chapter Beats
          </button>
        </div>
      </div>

      {/* Visual Timeline Stream */}
      <div className="space-y-6 max-w-3xl mx-auto py-2">
        {filteredTimeline.length === 0 ? (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
            <Clock className="w-8 h-8 text-emerald-400 mx-auto opacity-70" />
            <h3 className="text-sm font-semibold text-slate-200">No timeline events recorded</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Place pivotal world history moments, character breakthroughs, and supernatural incidents onto your chronological axis.
            </p>
            <button
              onClick={() => setShowNewModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
            >
              + Add Timeline Event
            </button>
          </div>
        ) : (
          filteredTimeline.map((item, idx) => {
            const col = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.character;

            return (
              <div key={item.id} className="relative flex items-start gap-4 group">
                {/* Node & Line */}
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-8 h-8 rounded-full bg-[#181d27] border-2 border-[#2b354b] group-hover:border-blue-400 flex items-center justify-center font-mono text-xs font-bold text-slate-300 transition-colors shadow-sm">
                    {idx + 1}
                  </div>
                  {idx < filteredTimeline.length - 1 && (
                    <div className="w-0.5 h-20 bg-gradient-to-b from-[#283248] to-[#1c2230] my-1" />
                  )}
                </div>

                {/* Event Card */}
                <div className="flex-1 bg-[#13161c] border border-[#222733] hover:border-[#2e374d] rounded-2xl p-5 space-y-2.5 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        {item.dateOrEra}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.2 rounded-full uppercase font-mono font-semibold border ${col.badge}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">
                        {item.importance}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm(`Delete timeline event "${item.title}"?`)) {
                          deleteTimelineEvent(item.id);
                        }
                      }}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 text-xs self-start sm:self-auto transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>

                  {/* Character & Location references */}
                  {item.characterIds && item.characterIds.length > 0 && (
                    <div className="pt-2 border-t border-[#1c222e] flex flex-wrap gap-1.5 text-[11px] text-slate-400">
                      <span className="text-slate-500">Involved:</span>
                      {item.characterIds.map((cid) => (
                        <span key={cid} className="px-2 py-0.5 rounded bg-[#181d27] text-slate-300">
                          {charMap.get(cid) || 'Unknown'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Event Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12151b] border border-[#262c3b] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Add Timeline Event</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Date / Era *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8 years ago or Day 4"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                  <select
                    value={newCat}
                    onChange={(e: any) => setNewCat(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="historical">Historical</option>
                    <option value="character">Character</option>
                    <option value="organization">Organization</option>
                    <option value="supernatural">Supernatural</option>
                    <option value="chapter">Chapter Beat</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Ash-Fall Quake"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="What occurred during this incident?"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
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
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
