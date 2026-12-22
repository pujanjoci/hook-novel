'use client';

import React, { useState, useMemo } from 'react';
import { Chapter } from '@/types/novel';
import { useProject } from '@/lib/context/ProjectContext';
import { X, Search, Users, FileText, Globe, Layers } from 'lucide-react';

interface ChapterReferenceDrawerProps {
  chapter: Chapter;
  onClose: () => void;
  onSwitchToOutline: () => void;
}

export function ChapterReferenceDrawer({
  chapter,
  onClose,
  onSwitchToOutline,
}: ChapterReferenceDrawerProps) {
  const { data } = useProject();
  const [tab, setTab] = useState<'outline' | 'characters' | 'world' | 'tiers'>('outline');
  const [filter, setFilter] = useState('');
  const tierSystems = useMemo(() => data.tierSystems || [], [data.tierSystems]);

  const sortedCharacters = useMemo(() => {
    const q = filter.toLowerCase();
    const list = data.characters.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.shortTermGoal?.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => {
      const aInChap =
        a.id === chapter.povCharacterId || chapter.mainCharacterIds?.includes(a.id) ? 1 : 0;
      const bInChap =
        b.id === chapter.povCharacterId || chapter.mainCharacterIds?.includes(b.id) ? 1 : 0;
      return bInChap - aInChap;
    });
  }, [data.characters, filter, chapter.povCharacterId, chapter.mainCharacterIds]);

  const filteredLocations = useMemo(() => {
    const q = filter.toLowerCase();
    return data.locations.filter(
      (l) => !q || l.name.toLowerCase().includes(q) || l.description?.toLowerCase().includes(q)
    );
  }, [data.locations, filter]);

  const filteredLore = useMemo(() => {
    const q = filter.toLowerCase();
    return data.lore.filter(
      (l) => !q || l.title.toLowerCase().includes(q) || l.description?.toLowerCase().includes(q)
    );
  }, [data.lore, filter]);

  const filteredNotes = useMemo(() => {
    const q = filter.toLowerCase();
    return data.notes.filter(
      (n) => !q || n.title.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
    );
  }, [data.notes, filter]);

  return (
    <aside className="w-80 xl:w-96 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <span className="text-xs font-semibold text-[var(--ink-primary)]">Story Reference</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded-md cursor-pointer"
          aria-label="Close reference panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-3 py-2 border-b border-[var(--border-subtle)] flex items-center gap-1">
        {[
          { id: 'outline', label: 'Outline', icon: FileText },
          { id: 'characters', label: 'Cast', icon: Users },
          { id: 'tiers', label: 'Tiers', icon: Layers },
          { id: 'world', label: 'World', icon: Globe },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'outline' | 'characters' | 'world' | 'tiers')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab !== 'outline' && (
        <div className="px-3 py-2 border-b border-[var(--border-subtle)]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter..."
              className="w-full pl-8 pr-3 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-xs">
        {tab === 'outline' && (
          <>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--ink-primary)]">Chapter Purpose</span>
                <button
                  type="button"
                  onClick={onSwitchToOutline}
                  className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Edit outline
                </button>
              </div>
              <p className="text-[var(--ink-secondary)] leading-relaxed">
                {chapter.purpose || 'No chapter purpose defined yet.'}
              </p>
            </div>

            {chapter.summary && (
              <div className="space-y-1 pt-3 border-t border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--ink-primary)] block">Summary</span>
                <p className="text-[var(--ink-secondary)] leading-relaxed whitespace-pre-wrap">
                  {chapter.summary}
                </p>
              </div>
            )}

            {chapter.chronologicalEvents?.length > 0 && (
              <div className="space-y-1.5 pt-3 border-t border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--ink-primary)] block">Scene Beats</span>
                <ol className="space-y-1.5 list-decimal list-inside text-[var(--ink-secondary)]">
                  {chapter.chronologicalEvents.map((ev, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {ev}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {chapter.infoRevealed?.length > 0 && (
              <div className="space-y-1.5 pt-3 border-t border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--status-done)] block">
                  Reveals to Include
                </span>
                <ul className="space-y-1 text-[var(--ink-secondary)]">
                  {chapter.infoRevealed.map((r, idx) => (
                    <li key={idx}>• {r}</li>
                  ))}
                </ul>
              </div>
            )}

            {chapter.cliffhanger && (
              <div className="space-y-1 pt-3 border-t border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--ink-primary)] block">Ending Hook</span>
                <p className="text-[var(--ink-secondary)] leading-relaxed">{chapter.cliffhanger}</p>
              </div>
            )}

            {chapter.authorNotes && (
              <div className="space-y-1 pt-3 border-t border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--ink-primary)] block">
                  Drafting Notes
                </span>
                <p className="text-[var(--ink-secondary)] leading-relaxed whitespace-pre-wrap">
                  {chapter.authorNotes}
                </p>
              </div>
            )}
          </>
        )}

        {tab === 'characters' && (
          <>
            {sortedCharacters.length === 0 ? (
              <p className="text-[var(--ink-muted)] text-center py-8">
                No characters added to this novel yet.
              </p>
            ) : (
              sortedCharacters.map((c) => {
                const isPov = c.id === chapter.povCharacterId;
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">{c.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--ink-muted)]">
                        {isPov ? 'POV' : c.role}
                      </span>
                    </div>
                    {c.shortTermGoal && (
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        <strong className="text-[var(--ink-primary)]">Goal:</strong> {c.shortTermGoal}
                      </p>
                    )}
                    {c.traits?.length > 0 && (
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        {c.traits.slice(0, 4).join(', ')}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}

        {tab === 'tiers' && (
          <div className="space-y-3">
            {tierSystems.length === 0 ? (
              <p className="text-[var(--ink-muted)] text-center py-8">
                No tier systems defined yet.
              </p>
            ) : (
              tierSystems.map((sys) => (
                <div
                  key={sys.id}
                  className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--ink-primary)]">{sys.name}</span>
                    <span className="text-[10px] capitalize text-[var(--ink-muted)]">
                      {sys.domain}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {[...sys.stages]
                      .sort((a, b) => a.rank - b.rank)
                      .map((st) => (
                        <div
                          key={st.id}
                          className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-secondary)]"
                        >
                          <span className="truncate">
                            {st.rank}. {st.name}
                          </span>
                          {st.subRanks && st.subRanks.length > 0 && (
                            <span className="text-[10px] text-[var(--ink-muted)] shrink-0">
                              {st.subRanks.join('/')}
                            </span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'world' && (
          <div className="space-y-4">
            <div>
              <span className="font-semibold text-[var(--ink-primary)] block mb-2">
                Locations ({filteredLocations.length})
              </span>
              {filteredLocations.length === 0 ? (
                <p className="text-[var(--ink-muted)]">No locations yet.</p>
              ) : (
                <div className="space-y-2">
                  {filteredLocations.map((loc) => (
                    <div
                      key={loc.id}
                      className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                    >
                      <div className="font-medium text-[var(--ink-primary)]">{loc.name}</div>
                      {loc.description && (
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 line-clamp-3">
                          {loc.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--ink-primary)] block mb-2">
                Lore ({filteredLore.length})
              </span>
              {filteredLore.length === 0 ? (
                <p className="text-[var(--ink-muted)]">No lore entries yet.</p>
              ) : (
                <div className="space-y-2">
                  {filteredLore.map((l) => (
                    <div
                      key={l.id}
                      className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                    >
                      <div className="font-medium text-[var(--ink-primary)]">{l.title}</div>
                      {l.description && (
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 line-clamp-3">
                          {l.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--ink-primary)] block mb-2">
                Notes ({filteredNotes.length})
              </span>
              {filteredNotes.length === 0 ? (
                <p className="text-[var(--ink-muted)]">No notes yet.</p>
              ) : (
                <div className="space-y-2">
                  {filteredNotes.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                    >
                      <div className="font-medium text-[var(--ink-primary)]">{n.title}</div>
                      {n.content && (
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 line-clamp-3">
                          {n.content}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
