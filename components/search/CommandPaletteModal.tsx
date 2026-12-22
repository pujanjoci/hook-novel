'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import {
  Search,
  X,
  Users,
  FileText,
  Milestone,
  HelpCircle,
  Eye,
  Shield,
  Zap,
  MapPin,
  Clock,
  Layers,
  Sparkles,
  Plus,
  ArrowRight,
  TrendingUp,
  Library,
  BookMarked,
} from 'lucide-react';

interface PaletteItem {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  isAction?: boolean;
  actionType?: string;
  onRun?: () => void;
}

export function CommandPaletteModal() {
  const { isSearchOpen } = useProject();
  if (!isSearchOpen) return null;
  return <CommandPaletteInner />;
}

function CommandPaletteInner() {
  const {
    data,
    projectId,
    projectsList,
    switchProject,
    setIsSearchOpen,
    setQuickAddType,
  } = useProject();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const navigationCommands = useMemo(
    () => [
      { title: 'All Novels Library', category: 'Novels', icon: Library, href: '/write/projects' },
      { title: 'Novel Workspace', category: 'Navigation', icon: TrendingUp, href: `/write/projects/${projectId}` },
      { title: 'Chapters', category: 'Navigation', icon: FileText, href: `/write/projects/${projectId}/chapters` },
      { title: 'Story Arcs', category: 'Navigation', icon: Milestone, href: `/write/projects/${projectId}/arcs` },
      { title: 'Notes', category: 'Navigation', icon: FileText, href: `/write/projects/${projectId}/notes` },
      { title: 'Story Overview', category: 'Story Bible', icon: FileText, href: `/write/projects/${projectId}/story` },
      { title: 'Story Concept', category: 'Story Bible', icon: Sparkles, href: `/write/projects/${projectId}/concept` },
      { title: 'Characters', category: 'Story Bible', icon: Users, href: `/write/projects/${projectId}/characters` },
      { title: 'Relationship Graph', category: 'Story Bible', icon: Users, href: `/write/projects/${projectId}/relationships` },
      { title: 'Tiers & Powers', category: 'Story Bible', icon: Zap, href: `/write/projects/${projectId}/powers` },
      { title: 'Organizations', category: 'Story Bible', icon: Shield, href: `/write/projects/${projectId}/organizations` },
      { title: 'Factions', category: 'Story Bible', icon: Shield, href: `/write/projects/${projectId}/factions` },
      { title: 'Worldbuilding', category: 'Story Bible', icon: MapPin, href: `/write/projects/${projectId}/world` },
      { title: 'Locations', category: 'Story Bible', icon: MapPin, href: `/write/projects/${projectId}/locations` },
      { title: 'Lore & Secrets', category: 'Story Bible', icon: FileText, href: `/write/projects/${projectId}/lore` },
      { title: 'Mysteries', category: 'Story Bible', icon: HelpCircle, href: `/write/projects/${projectId}/mysteries` },
      { title: 'Foreshadowing', category: 'Story Bible', icon: Eye, href: `/write/projects/${projectId}/foreshadowing` },
      { title: 'Story Timeline', category: 'Story Bible', icon: Clock, href: `/write/projects/${projectId}/timeline` },
      { title: 'Plot Threads', category: 'Story Bible', icon: Layers, href: `/write/projects/${projectId}/plot-threads` },
      { title: 'Story Progression', category: 'Story Bible', icon: TrendingUp, href: `/write/projects/${projectId}/progression` },
      { title: 'Continuity Checker', category: 'Story Bible', icon: HelpCircle, href: `/write/projects/${projectId}/continuity` },
      { title: 'Settings', category: 'Settings', icon: FileText, href: `/write/projects/${projectId}/settings` },
    ],
    [projectId]
  );

  const quickActions = useMemo(
    () => [
      { title: 'New Chapter', actionType: 'chapter', icon: Plus },
      { title: 'New Character', actionType: 'character', icon: Plus },
      { title: 'New Arc', actionType: 'arc', icon: Plus },
      { title: 'New Note', actionType: 'note', icon: Plus },
      { title: 'New Mystery', actionType: 'mystery', icon: Plus },
      { title: 'New Location', actionType: 'location', icon: Plus },
      { title: 'New Power', actionType: 'power', icon: Plus },
    ],
    []
  );

  const entityResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const results: PaletteItem[] = [];

    // Other novels
    projectsList
      .filter((p) => p.title.toLowerCase().includes(q) || p.genre.toLowerCase().includes(q))
      .forEach((p) => {
        results.push({
          title: `Switch to "${p.title}"`,
          subtitle: `Novel · ${p.chapterCount} ch · ${p.wordCount.toLocaleString()} words`,
          icon: BookMarked,
          onRun: () => switchProject(p.id, `/write/projects/${p.id}`),
        });
      });

    // Chapters (including prose content!)
    data.chapters
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          `chapter ${c.chapterNumber}`.includes(q) ||
          c.summary?.toLowerCase().includes(q) ||
          c.content?.toLowerCase().includes(q)
      )
      .forEach((c) => {
        results.push({
          title: `Ch. ${c.chapterNumber}: ${c.title}`,
          subtitle: `Chapter · ${c.status} · ${(c.wordCount || 0).toLocaleString()} words`,
          icon: FileText,
          href: `/write/projects/${projectId}/chapters/${c.id}`,
        });
      });

    // Characters
    data.characters
      .filter((c) => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q))
      .forEach((c) => {
        results.push({
          title: c.name,
          subtitle: `Character · ${c.role}`,
          icon: Users,
          href: `/write/projects/${projectId}/characters/${c.id}`,
        });
      });

    // Arcs
    data.arcs
      .filter((a) => a.title.toLowerCase().includes(q) || `arc ${a.arcNumber}`.includes(q))
      .forEach((a) => {
        results.push({
          title: `Arc ${a.arcNumber}: ${a.title}`,
          subtitle: `Arc · ${a.status}`,
          icon: Milestone,
          href: `/write/projects/${projectId}/arcs/${a.id}`,
        });
      });

    // Mysteries
    data.mysteries
      .filter((m) => m.name.toLowerCase().includes(q) || m.question.toLowerCase().includes(q))
      .forEach((m) => {
        results.push({
          title: m.name,
          subtitle: `Mystery · ${m.status}`,
          icon: HelpCircle,
          href: `/write/projects/${projectId}/mysteries`,
        });
      });

    // Tier Systems
    (data.tierSystems || [])
      .filter((ts) => ts.name.toLowerCase().includes(q) || ts.domain.toLowerCase().includes(q))
      .forEach((ts) => {
        results.push({
          title: ts.name,
          subtitle: `Tier System · ${ts.domain} · ${ts.stages.length} stages`,
          icon: Zap,
          href: `/write/projects/${projectId}/powers`,
        });
      });

    // Locations
    data.locations
      .filter((l) => l.name.toLowerCase().includes(q) || l.region.toLowerCase().includes(q))
      .forEach((l) => {
        results.push({
          title: l.name,
          subtitle: `Location · ${l.type}`,
          icon: MapPin,
          href: `/write/projects/${projectId}/locations`,
        });
      });

    return results.slice(0, 10);
  }, [data, projectId, projectsList, query, switchProject]);

  const combinedList = useMemo(() => {
    if (!query.trim()) {
      return [
        ...quickActions.map((qa) => ({
          title: qa.title,
          subtitle: 'Quick Add',
          icon: qa.icon,
          isAction: true,
          actionType: qa.actionType,
        })),
        ...navigationCommands.map((nc) => ({
          title: nc.title,
          subtitle: nc.category,
          icon: nc.icon,
          href: nc.href,
        })),
      ];
    }

    const q = query.toLowerCase();
    const filteredNav = navigationCommands
      .filter((nc) => nc.title.toLowerCase().includes(q))
      .map((nc) => ({
        title: nc.title,
        subtitle: nc.category,
        icon: nc.icon,
        href: nc.href,
      }));

    const filteredActions = quickActions
      .filter((qa) => qa.title.toLowerCase().includes(q))
      .map((qa) => ({
        title: qa.title,
        subtitle: 'Quick Add',
        icon: qa.icon,
        isAction: true,
        actionType: qa.actionType,
      }));

    return [...entityResults, ...filteredActions, ...filteredNav];
  }, [query, navigationCommands, quickActions, entityResults]);

  const handleSelect = (item: PaletteItem) => {
    setIsSearchOpen(false);
    if (item.onRun) {
      item.onRun();
    } else if (item.isAction && item.actionType) {
      setQuickAddType(item.actionType);
    } else if (item.href) {
      router.push(item.href);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, combinedList.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedList.length) % Math.max(1, combinedList.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (combinedList[selectedIndex]) {
        handleSelect(combinedList[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center pt-4 sm:pt-16 px-2 sm:px-4 bg-black/70 backdrop-blur-sm"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85dvh] sm:max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-3.5 sm:px-4 py-3 border-b border-[var(--border-subtle)] gap-2.5">
          <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] text-xs sm:text-sm focus:outline-none"
            placeholder="Search novels, chapters, prose, characters, or actions..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-mono bg-[var(--bg-elevated)] text-[var(--ink-muted)] border border-[var(--border-subtle)] rounded">
            ESC
          </kbd>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {combinedList.length === 0 ? (
            <div className="py-12 text-center text-[var(--ink-muted)] text-xs">
              No matching novels, chapters, or commands found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            combinedList.map((item, idx) => {
              const Icon = item.icon || ArrowRight;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-1.5 rounded-md ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs sm:text-sm font-medium leading-none mb-1 truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="text-[11px] text-[var(--accent)] shrink-0 font-mono">
                      Open ↵
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>esc close</span>
          </div>
          <div className="hidden sm:block">Global Search</div>
        </div>
      </div>
    </div>
  );
}
