'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { runContinuityAudit } from '@/lib/continuity/checker';
import { CommandPaletteModal } from '@/components/search/CommandPaletteModal';
import { QuickAddModal } from '@/components/quickadd/QuickAddModal';
import { StoryAssistantDrawer } from '@/components/ai/StoryAssistantDrawer';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Users,
  GitFork,
  Shield,
  Flag,
  Zap,
  Globe,
  MapPin,
  Scroll,
  HelpCircle,
  Eye,
  Milestone,
  FileText,
  Clock,
  Layers,
  Share2,
  TrendingUp,
  UserCheck,
  Building2,
  AlertTriangle,
  StickyNote,
  Settings,
  Search,
  Plus,
  Bot,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  BookMarked,
  Check,
  PenLine,
  Library,
  CloudUpload,
  ExternalLink,
  Database,
} from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    data,
    projectId,
    projectsList,
    editorPrefs,
    updateEditorPrefs,
    setIsSearchOpen,
    setQuickAddType,
    isAssistantOpen,
    setIsAssistantOpen,
    switchProject,
    createNewProject,
    createChapter,
    toast,
  } = useProject();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isQuickAddMenuOpen, setIsQuickAddMenuOpen] = useState(false);
  const [isStoryBibleOpen, setIsStoryBibleOpen] = useState(false);
  const [showNewNovelModal, setShowNewNovelModal] = useState(false);
  const [newNovelTitle, setNewNovelTitle] = useState('');
  const [newNovelGenre, setNewNovelGenre] = useState('Fantasy');
  const [prevPathname, setPrevPathname] = useState(pathname);
  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const quickAddMenuRef = useRef<HTMLDivElement>(null);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
    setIsProjectDropdownOpen(false);
    setIsQuickAddMenuOpen(false);
  }

  const isFocusMode = editorPrefs.focusMode && Boolean(pathname?.includes('/chapters/'));

  const continuityIssues = useMemo(() => runContinuityAudit(data), [data]);
  const unresolvedMysteries = useMemo(
    () => data.mysteries.filter((m) => m.status !== 'solved').length,
    [data.mysteries]
  );
  const unpaidForeshadowing = useMemo(
    () =>
      data.foreshadowing.filter((f) => f.status === 'planted' || f.status === 'reinforced').length,
    [data.foreshadowing]
  );

  const sortedChapters = useMemo(
    () =>
      [...data.chapters].sort(
        (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
      ),
    [data.chapters]
  );

  const recentChapters = useMemo(() => sortedChapters.slice(0, 6), [sortedChapters]);

  // Close topbar dropdowns on outside click or Escape
  useEffect(() => {
    if (!isProjectDropdownOpen && !isQuickAddMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        isProjectDropdownOpen &&
        projectDropdownRef.current &&
        !projectDropdownRef.current.contains(target)
      ) {
        setIsProjectDropdownOpen(false);
      }
      if (
        isQuickAddMenuOpen &&
        quickAddMenuRef.current &&
        !quickAddMenuRef.current.contains(target)
      ) {
        setIsQuickAddMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsProjectDropdownOpen(false);
        setIsQuickAddMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProjectDropdownOpen, isQuickAddMenuOpen]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleOpenWriter = () => {
    if (sortedChapters.length > 0) {
      const mostRecent = [...sortedChapters].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )[0];
      router.push(`/write/projects/${projectId}/chapters/${mostRecent.id}`);
      return;
    }

    const ch = createChapter({
      chapterNumber: 1,
      title: 'Chapter 1',
      status: 'drafting',
      arcId: data.arcs[0]?.id,
      mainCharacterIds: [],
      summary: '',
      purpose: '',
      chronologicalEvents: [],
      characterDevelopment: [],
      infoRevealed: [],
      infoHidden: [],
      foreshadowingIds: [],
      consequences: [],
      cliffhanger: '',
      content: '',
      wordCount: 0,
      order: 1,
    });
    router.push(`/write/projects/${projectId}/chapters/${ch.id}`);
  };

  const handleQuickNewChapter = () => {
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.chapterNumber || 0)) + 1
        : 1;
    const ch = createChapter({
      chapterNumber: nextNum,
      title: `Chapter ${nextNum}`,
      status: 'drafting',
      arcId: data.arcs[0]?.id,
      mainCharacterIds: [],
      summary: '',
      purpose: '',
      chronologicalEvents: [],
      characterDevelopment: [],
      infoRevealed: [],
      infoHidden: [],
      foreshadowingIds: [],
      consequences: [],
      cliffhanger: '',
      content: '',
      wordCount: 0,
      order: nextNum,
    });
    router.push(`/write/projects/${projectId}/chapters/${ch.id}`);
  };

  const storyBibleGroups = [
    {
      label: 'Story & Plot',
      items: [
        { label: 'Story Overview', icon: BookOpen, href: `/write/projects/${projectId}/story` },
        { label: 'Story Concept', icon: Compass, href: `/write/projects/${projectId}/concept` },
        { label: 'Story Progression', icon: TrendingUp, href: `/write/projects/${projectId}/progression` },
        { label: 'Timeline', icon: Clock, href: `/write/projects/${projectId}/timeline` },
        { label: 'Plot Threads', icon: Layers, href: `/write/projects/${projectId}/plot-threads` },
      ],
    },
    {
      label: 'Characters',
      items: [
        {
          label: 'Characters',
          icon: Users,
          href: `/write/projects/${projectId}/characters`,
          badge: data.characters.length,
        },
        { label: 'Relationships Graph', icon: GitFork, href: `/write/projects/${projectId}/relationships` },
        { label: 'Protagonist Journey', icon: UserCheck, href: `/write/projects/${projectId}/protagonist-journey` },
      ],
    },
    {
      label: 'World & Systems',
      items: [
        { label: 'Power System', icon: Zap, href: `/write/projects/${projectId}/powers` },
        {
          label: 'Organizations',
          icon: Shield,
          href: `/write/projects/${projectId}/organizations`,
          badge: data.organizations.length,
        },
        { label: 'Organization Growth', icon: Building2, href: `/write/projects/${projectId}/organization-growth` },
        { label: 'Factions', icon: Flag, href: `/write/projects/${projectId}/factions` },
        { label: 'World Building', icon: Globe, href: `/write/projects/${projectId}/world` },
        { label: 'Locations', icon: MapPin, href: `/write/projects/${projectId}/locations` },
        { label: 'Lore & Secrets', icon: Scroll, href: `/write/projects/${projectId}/lore` },
      ],
    },
    {
      label: 'Mystery & Continuity',
      items: [
        {
          label: 'Mysteries',
          icon: HelpCircle,
          href: `/write/projects/${projectId}/mysteries`,
          badge: unresolvedMysteries,
          alert: unresolvedMysteries > 0,
        },
        {
          label: 'Foreshadowing',
          icon: Eye,
          href: `/write/projects/${projectId}/foreshadowing`,
          badge: unpaidForeshadowing,
        },
        { label: 'Story Connections', icon: Share2, href: `/write/projects/${projectId}/connections` },
        {
          label: 'Continuity Checker',
          icon: AlertTriangle,
          href: `/write/projects/${projectId}/continuity`,
          badge: continuityIssues.length,
          alert: continuityIssues.length > 0,
        },
      ],
    },
  ];

  const renderSidebarBody = (isMobile = false) => {
    const showLabels = isMobile || isSidebarOpen;
    return (
      <>
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5 custom-scrollbar">
          {/* Novels Section */}
          <div>
            {showLabels && (
              <div className="px-2.5 pb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--ink-muted)]">
                <span>Novels</span>
                <button
                  type="button"
                  onClick={() => setShowNewNovelModal(true)}
                  className="text-[var(--accent)] hover:underline text-[11px] font-medium cursor-pointer"
                >
                  + New
                </button>
              </div>
            )}
            <div className="space-y-0.5">
              <Link
                href="/write/projects"
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname === '/write/projects'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'All Novels' : undefined}
              >
                <Library className="w-4 h-4 shrink-0" />
                {showLabels && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">All Novels</span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                      {projectsList.length}
                    </span>
                  </div>
                )}
              </Link>

              {showLabels && (
                <div className="pt-1 space-y-0.5">
                  {projectsList.slice(0, 4).map((p) => {
                    const active = p.id === projectId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => switchProject(p.id)}
                        className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] font-medium border border-[var(--border-subtle)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        <span className="text-[10px] font-mono tabular-nums shrink-0 text-[var(--ink-muted)]">
                          {p.chapterCount}ch
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Writing Section */}
          <div>
            {showLabels && (
              <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                Writing
              </div>
            )}
            <div className="space-y-0.5">
              <Link
                href={`/write/projects/${projectId}`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname === `/write/projects/${projectId}` || pathname === '/write'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Novel Workspace' : undefined}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                {showLabels && <span className="truncate">Novel Workspace</span>}
              </Link>

              <Link
                href={`/write/projects/${projectId}/chapters`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname?.startsWith(`/write/projects/${projectId}/chapters`)
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Chapters' : undefined}
              >
                <FileText className="w-4 h-4 shrink-0" />
                {showLabels && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">Chapters</span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                      {data.chapters.length}
                    </span>
                  </div>
                )}
              </Link>

              {/* Quick Chapter Jump */}
              {showLabels && (
                <div className="pl-5 pr-1 py-1 space-y-0.5 border-l border-[var(--border-subtle)] ml-4">
                  {recentChapters.map((ch) => {
                    const chHref = `/write/projects/${projectId}/chapters/${ch.id}`;
                    const active = pathname === chHref;
                    return (
                      <Link
                        key={ch.id}
                        href={chHref}
                        className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md text-[11px] transition-colors ${
                          active
                            ? 'bg-[var(--bg-elevated)] text-[var(--accent)] font-medium'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <span className="truncate">
                          {ch.chapterNumber}. {ch.title}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums shrink-0 opacity-75">
                          {(ch.wordCount || 0).toLocaleString()}
                        </span>
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleQuickNewChapter}
                    className="w-full text-left flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3 shrink-0" />
                    <span>Write new chapter</span>
                  </button>
                </div>
              )}

              <Link
                href={`/write/projects/${projectId}/arcs`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname?.startsWith(`/write/projects/${projectId}/arcs`)
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Story Arcs' : undefined}
              >
                <Milestone className="w-4 h-4 shrink-0" />
                {showLabels && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">Story Arcs</span>
                    {data.arcs.length > 0 && (
                      <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                        {data.arcs.length}
                      </span>
                    )}
                  </div>
                )}
              </Link>

              <Link
                href={`/write/projects/${projectId}/powers`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname === `/write/projects/${projectId}/powers`
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Tiers & Powers' : undefined}
              >
                <Zap className="w-4 h-4 shrink-0" />
                {showLabels && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">Tiers & Powers</span>
                    {(data.tierSystems?.length || 0) > 0 && (
                      <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                        {data.tierSystems?.length}
                      </span>
                    )}
                  </div>
                )}
              </Link>

              <Link
                href={`/write/projects/${projectId}/notes`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname === `/write/projects/${projectId}/notes`
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Notes' : undefined}
              >
                <StickyNote className="w-4 h-4 shrink-0" />
                {showLabels && <span className="truncate">Notes</span>}
              </Link>

              <Link
                href={`/write/projects/${projectId}/publish`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  pathname === `/write/projects/${projectId}/publish`
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!showLabels ? 'Publish & Sheets' : undefined}
              >
                <CloudUpload className="w-4 h-4 shrink-0" />
                {showLabels && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">Publish & Sheets</span>
                    {data.project.isPublishedOnSite && (
                      <span className="text-[10px] font-medium text-[var(--status-done)]">
                        Live
                      </span>
                    )}
                  </div>
                )}
              </Link>
            </div>
          </div>

          {/* Story Bible Collapsible Section */}
          <div>
            {showLabels ? (
              <button
                type="button"
                onClick={() => setIsStoryBibleOpen((prev) => !prev)}
                className="w-full px-2.5 pb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <span>Story Bible</span>
                {isStoryBibleOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
            ) : null}

            {(isStoryBibleOpen || !showLabels) && (
              <div className="space-y-3">
                {storyBibleGroups.map((group) => (
                  <div key={group.label} className="space-y-0.5">
                    {showLabels && (
                      <div className="px-2.5 pt-1 text-[10px] font-medium text-[var(--ink-muted)] opacity-80">
                        {group.label}
                      </div>
                    )}
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                          }`}
                          title={!showLabels ? item.label : undefined}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {showLabels && (
                            <div className="flex-1 flex items-center justify-between min-w-0">
                              <span className="truncate">{item.label}</span>
                              {item.badge !== undefined && item.badge > 0 && (
                                <span
                                  className={`text-[11px] font-mono tabular-nums ${
                                    item.alert
                                      ? 'text-[var(--status-drafting)] font-semibold'
                                      : 'text-[var(--ink-muted)]'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer: Reader Link + DB Storage + Settings + Progress */}
        <div className="p-2.5 border-t border-[var(--border-subtle)] space-y-1.5 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            title={!showLabels ? 'Open Reader Site' : undefined}
          >
            <ExternalLink className="w-4 h-4 shrink-0 text-[var(--accent)]" />
            {showLabels && <span className="truncate">Open Reader Site</span>}
          </Link>

          <Link
            href="/write/db-storage"
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              pathname === '/write/db-storage'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
            title={!showLabels ? 'DB Storage' : undefined}
          >
            <Database className="w-4 h-4 shrink-0" />
            {showLabels && <span className="truncate">DB Storage</span>}
          </Link>

          <Link
            href={`/write/projects/${projectId}/settings`}
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              pathname === `/write/projects/${projectId}/settings`
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
            title={!showLabels ? 'Settings' : undefined}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {showLabels && <span className="truncate">Settings</span>}
          </Link>

          {showLabels && (
            <div className="px-2.5 py-1 text-[11px] text-[var(--ink-muted)] flex items-center justify-between tabular-nums">
              <span>{data.project.currentWordCount.toLocaleString()} words</span>
              <span>
                {data.chapters.length}/{data.project.targetChapters} ch
              </span>
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div
      className={`writer-studio ${
        editorPrefs.theme === 'light' ? 'writer-light' : ''
      } h-screen h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]`}
    >
      {/* Topbar (hidden in distraction-free Focus Mode) */}
      {!isFocusMode && (
        <header className="h-14 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 sm:px-4 flex items-center justify-between z-40 select-none">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] shrink-0 cursor-pointer flex items-center justify-center min-w-[36px] min-h-[36px]"
              aria-label="Toggle Navigation"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Desktop sidebar toggle */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="hidden md:flex p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              title="Toggle Sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Brand */}
            <Link href="/write/projects" className="flex items-center gap-2 mr-1 shrink-0">
              <BookMarked className="w-5 h-5 text-[var(--accent)] shrink-0" />
              <span
                className="font-medium text-base tracking-tight text-[var(--ink-primary)] hidden sm:inline"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                hooknovel
              </span>
              <span className="hidden sm:inline text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                Studio
              </span>
            </Link>

            {/* Active Novel Switcher */}
            <div ref={projectDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProjectDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] transition-colors max-w-[140px] sm:max-w-[230px] cursor-pointer"
              >
                <span className="truncate">{data.project.title}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
              </button>

              {isProjectDropdownOpen && (
                <div
                  className="absolute left-0 mt-1.5 w-72 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl py-1.5 z-50"
                  onClick={() => setIsProjectDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    Switch Novel ({projectsList.length})
                  </div>
                  <div className="max-h-56 overflow-y-auto custom-scrollbar">
                    {projectsList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => switchProject(p.id)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer ${
                          p.id === projectId
                            ? 'text-[var(--accent)] font-medium bg-[var(--accent-soft)]'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
                          {p.chapterCount}ch · {p.wordCount.toLocaleString()}w
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-[var(--border-subtle)] mt-1 pt-1 px-1.5 space-y-0.5">
                    <Link
                      href="/write/projects"
                      className="w-full text-left px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] rounded-md flex items-center gap-2"
                    >
                      <Library className="w-3.5 h-3.5" />
                      All Novels Library
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowNewNovelModal(true)}
                      className="w-full text-left px-2.5 py-1.5 text-xs text-[var(--accent)] hover:bg-[var(--accent-soft)] rounded-md flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create New Novel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenWriter}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
              title="Open Chapter Writer"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Write</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              title="Search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-[var(--bg-surface)] text-[var(--ink-muted)] rounded border border-[var(--border-subtle)]">
                Ctrl K
              </kbd>
            </button>

            <div ref={quickAddMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsQuickAddMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-xs font-medium transition-colors cursor-pointer"
                title="Quick Add"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New</span>
              </button>

              {isQuickAddMenuOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-44 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl py-1 z-50 text-xs"
                  onClick={() => setIsQuickAddMenuOpen(false)}
                >
                  {[
                    { label: 'Chapter', type: 'chapter' },
                    { label: 'Character', type: 'character' },
                    { label: 'Arc', type: 'arc' },
                    { label: 'Note', type: 'note' },
                    { label: 'Mystery', type: 'mystery' },
                    { label: 'Location', type: 'location' },
                    { label: 'Organization', type: 'organization' },
                    { label: 'Faction', type: 'faction' },
                    { label: 'Power', type: 'power' },
                    { label: 'Timeline Event', type: 'timeline' },
                  ].map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setQuickAddType(item.type)}
                      className="w-full text-left px-3 py-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsAssistantOpen(!isAssistantOpen)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isAssistantOpen
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
              title="Story Agent"
              aria-label="Toggle Story Agent"
            >
              <Bot className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                updateEditorPrefs({ theme: editorPrefs.theme === 'dark' ? 'light' : 'dark' })
              }
              className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              title="Toggle Theme"
            >
              {editorPrefs.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* Main Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {!isFocusMode && (
          <aside
            className={`shrink-0 hidden md:flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200 select-none h-full overflow-hidden ${
              isSidebarOpen ? 'w-64' : 'w-16'
            }`}
          >
            {renderSidebarBody(false)}
          </aside>
        )}

        <main className="flex-1 min-w-0 overflow-y-auto h-full bg-[var(--bg-canvas)] custom-scrollbar overscroll-contain">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {!isFocusMode && isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col h-full z-10 shadow-2xl select-none"
            aria-label="Mobile Navigation"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] shrink-0">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-[var(--accent)] shrink-0" />
                <span className="font-semibold text-sm text-[var(--ink-primary)]">
                  Novel Builder
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] rounded-lg cursor-pointer"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[110] flex items-center gap-2.5 px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--ink-primary)] rounded-xl shadow-2xl text-xs">
          <Check
            className={`w-3.5 h-3.5 shrink-0 ${
              toast.type === 'error' ? 'text-[var(--status-danger)]' : 'text-[var(--accent)]'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Global Modals */}
      <CommandPaletteModal />
      <QuickAddModal />
      <StoryAssistantDrawer />

      {/* New Novel Modal */}
      {showNewNovelModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-xl shadow-2xl p-5">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
              Create New Novel
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newNovelTitle.trim()) return;
                createNewProject(newNovelTitle.trim(), newNovelGenre.trim() || 'Fiction');
                setShowNewNovelModal(false);
                setNewNovelTitle('');
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Novel Title
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Clockwork Sovereign"
                  value={newNovelTitle}
                  onChange={(e) => setNewNovelTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Genre
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fantasy, Sci-Fi, Mystery"
                  value={newNovelGenre}
                  onChange={(e) => setNewNovelGenre(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="mt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewNovelModal(false)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Create Novel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
