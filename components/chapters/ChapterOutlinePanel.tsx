'use client';

import React, { useState } from 'react';
import { Chapter } from '@/types/novel';
import { useProject } from '@/lib/context/ProjectContext';
import { SelectMenu } from '@/components/ui/SelectMenu';
import { Clock, Users, Eye, EyeOff, X, StickyNote } from 'lucide-react';

interface ChapterOutlinePanelProps {
  chapter: Chapter;
}

export function ChapterOutlinePanel({ chapter }: ChapterOutlinePanelProps) {
  const { data, updateChapter } = useProject();
  const { arcs, characters, locations } = data;

  const [newEvent, setNewEvent] = useState('');
  const [newCharDev, setNewCharDev] = useState('');
  const [newReveal, setNewReveal] = useState('');
  const [newHidden, setNewHidden] = useState('');
  const [newConsequence, setNewConsequence] = useState('');

  const handleUpdate = (field: keyof Chapter, val: unknown) => {
    updateChapter(chapter.id, { [field]: val } as Partial<Chapter>);
  };

  const addToList = (field: keyof Chapter, item: string) => {
    if (!item.trim()) return;
    const current = (chapter[field] as string[]) || [];
    handleUpdate(field, [...current, item.trim()]);
  };

  const removeFromList = (field: keyof Chapter, idxToRemove: number) => {
    const current = (chapter[field] as string[]) || [];
    handleUpdate(
      field,
      current.filter((_, idx) => idx !== idxToRemove)
    );
  };

  const toggleMainCharacter = (charId: string) => {
    const current = chapter.mainCharacterIds || [];
    if (current.includes(charId)) {
      handleUpdate(
        'mainCharacterIds',
        current.filter((id) => id !== charId)
      );
    } else {
      handleUpdate('mainCharacterIds', [...current, charId]);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left 2 columns */}
      <div className="lg:col-span-2 space-y-5">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Chapter Number
              </label>
              <input
                type="number"
                value={chapter.chapterNumber}
                onChange={(e) => handleUpdate('chapterNumber', Number(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Chapter Title
              </label>
              <input
                type="text"
                value={chapter.title}
                onChange={(e) => handleUpdate('title', e.target.value)}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-sm font-semibold text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--accent)] mb-1">
              Chapter Purpose (What must this chapter accomplish?)
            </label>
            <textarea
              rows={2}
              value={chapter.purpose}
              onChange={(e) => handleUpdate('purpose', e.target.value)}
              placeholder="The structural mission of this chapter in the novel..."
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Narrative Summary
            </label>
            <textarea
              rows={4}
              value={chapter.summary}
              onChange={(e) => handleUpdate('summary', e.target.value)}
              placeholder="Beat-by-beat summary of what happens in this chapter..."
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
            />
          </div>
        </div>

        {/* Chronological Events */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-3">
          <h2 className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
            Chronological Scene & Event Progression
          </h2>

          <div className="space-y-2">
            {chapter.chronologicalEvents?.map((event, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
              >
                <span className="font-mono text-[var(--accent)] shrink-0">{idx + 1}.</span>
                <span className="flex-1 leading-relaxed">{event}</span>
                <button
                  type="button"
                  onClick={() => removeFromList('chronologicalEvents', idx)}
                  className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              placeholder="Add scene beat..."
              value={newEvent}
              onChange={(e) => setNewEvent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addToList('chronologicalEvents', newEvent);
                  setNewEvent('');
                }
              }}
              className="flex-1 px-3 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => {
                addToList('chronologicalEvents', newEvent);
                setNewEvent('');
              }}
              className="px-3 py-1.5 bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] text-xs rounded-lg border border-[var(--border-subtle)] cursor-pointer"
            >
              Add Event
            </button>
          </div>
        </div>

        {/* Character Development */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-3">
          <h2 className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
            Character Development
          </h2>

          <div className="space-y-2">
            {chapter.characterDevelopment?.map((dev, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
              >
                <span className="flex-1 leading-relaxed">{dev}</span>
                <button
                  type="button"
                  onClick={() => removeFromList('characterDevelopment', idx)}
                  className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              placeholder="What shifts for characters in this chapter..."
              value={newCharDev}
              onChange={(e) => setNewCharDev(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addToList('characterDevelopment', newCharDev);
                  setNewCharDev('');
                }
              }}
              className="flex-1 px-3 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => {
                addToList('characterDevelopment', newCharDev);
                setNewCharDev('');
              }}
              className="px-3 py-1.5 bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-xs rounded-lg border border-[var(--border-subtle)] cursor-pointer"
            >
              Add Note
            </button>
          </div>
        </div>

        {/* Author Notes */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-2">
          <h2 className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
            <StickyNote className="w-3.5 h-3.5 text-[var(--accent)]" />
            Drafting Notes
          </h2>
          <textarea
            rows={3}
            value={chapter.authorNotes || ''}
            onChange={(e) => handleUpdate('authorNotes', e.target.value)}
            placeholder="Scratchpad for dialogue snippets, research links, or revision reminders..."
            className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
          />
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-5">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
            Perspective & Setting
          </h2>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Arc
            </label>
            <SelectMenu
              value={chapter.arcId || ''}
              options={[
                { value: '', label: 'Unassigned' },
                ...arcs.map((a) => ({
                  value: a.id,
                  label: `Arc ${a.arcNumber}: ${a.title}`,
                })),
              ]}
              onChange={(val) => handleUpdate('arcId', val || undefined)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              POV Character
            </label>
            <SelectMenu
              value={chapter.povCharacterId || ''}
              options={[
                { value: '', label: 'Unassigned / Omniscient' },
                ...characters.map((c) => ({
                  value: c.id,
                  label: `${c.name} (${c.role})`,
                })),
              ]}
              onChange={(val) => handleUpdate('povCharacterId', val || undefined)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Location
            </label>
            <SelectMenu
              value={chapter.locationId || ''}
              options={[
                { value: '', label: 'Unspecified' },
                ...locations.map((loc) => ({
                  value: loc.id,
                  label: `${loc.name} (${loc.type})`,
                })),
              ]}
              onChange={(val) => handleUpdate('locationId', val || undefined)}
              className="w-full"
            />
          </div>

          {characters.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                Characters Appearing
              </label>
              <div className="flex flex-wrap gap-1.5">
                {characters.map((c) => {
                  const selected = chapter.mainCharacterIds?.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleMainCharacter(c.id)}
                      className={`px-2 py-1 rounded-md text-[11px] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Information Revealed vs Hidden */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-semibold text-[var(--ink-primary)]">Information Delivery</h2>

          <div>
            <span className="text-[11px] font-medium text-[var(--status-done)] flex items-center gap-1 mb-1.5">
              <Eye className="w-3 h-3" />
              Revealed to Reader
            </span>
            <div className="space-y-1 mb-2">
              {chapter.infoRevealed?.map((rev, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]"
                >
                  <span>{rev}</span>
                  <button
                    type="button"
                    onClick={() => removeFromList('infoRevealed', idx)}
                    className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Add reveal..."
                value={newReveal}
                onChange={(e) => setNewReveal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToList('infoRevealed', newReveal);
                    setNewReveal('');
                  }
                }}
                className="flex-1 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addToList('infoRevealed', newReveal);
                  setNewReveal('');
                }}
                className="px-2.5 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] text-xs rounded-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <span className="text-[11px] font-medium text-[var(--status-drafting)] flex items-center gap-1 mb-1.5">
              <EyeOff className="w-3 h-3" />
              Kept Hidden
            </span>
            <div className="space-y-1 mb-2">
              {chapter.infoHidden?.map((hid, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]"
                >
                  <span>{hid}</span>
                  <button
                    type="button"
                    onClick={() => removeFromList('infoHidden', idx)}
                    className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Add secret..."
                value={newHidden}
                onChange={(e) => setNewHidden(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToList('infoHidden', newHidden);
                    setNewHidden('');
                  }
                }}
                className="flex-1 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addToList('infoHidden', newHidden);
                  setNewHidden('');
                }}
                className="px-2.5 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] text-xs rounded-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Ending Hook & Consequences */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-primary)] mb-1">
              Ending Hook / Cliffhanger
            </label>
            <textarea
              rows={2}
              value={chapter.cliffhanger}
              onChange={(e) => handleUpdate('cliffhanger', e.target.value)}
              placeholder="Why should the reader turn to the next chapter?"
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none leading-relaxed"
            />
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
              Consequences
            </label>
            <div className="space-y-1 mb-2">
              {chapter.consequences?.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]"
                >
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => removeFromList('consequences', idx)}
                    className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Add consequence..."
                value={newConsequence}
                onChange={(e) => setNewConsequence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToList('consequences', newConsequence);
                    setNewConsequence('');
                  }
                }}
                className="flex-1 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addToList('consequences', newConsequence);
                  setNewConsequence('');
                }}
                className="px-2.5 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] text-xs rounded-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
