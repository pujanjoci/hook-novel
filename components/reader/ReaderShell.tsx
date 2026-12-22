"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Type,
  X,
} from "lucide-react";
import { useReader } from "@/hooks/useReader";
import type {
  ChapterListItem,
  ReaderFontFamily,
  ReaderLineHeight,
  ReaderTheme,
  ReaderWidth,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ReaderShellProps {
  novelSlug: string;
  novelTitle: string;
  author: string;
  currentChapterNumber: number;
  chapters: ChapterListItem[];
  prevChapter: ChapterListItem | null;
  nextChapter: ChapterListItem | null;
  children: React.ReactNode;
}

const THEME_OPTIONS: Array<{
  id: ReaderTheme;
  label: string;
  bg: string;
  ink: string;
  border: string;
}> = [
  { id: "paper", label: "Paper", bg: "#faf9f6", ink: "#1e1d1a", border: "#dcd6ca" },
  { id: "sepia", label: "Sepia", bg: "#f4ecd8", ink: "#352b1f", border: "#d6c59e" },
  { id: "night", label: "Night", bg: "#111214", ink: "#dddad2", border: "#2c3036" },
];

const SIZE_OPTIONS: Array<{ id: "sm" | "md" | "lg" | "xl"; label: string }> = [
  { id: "sm", label: "16" },
  { id: "md", label: "18" },
  { id: "lg", label: "20" },
  { id: "xl", label: "22" },
];

const SPACING_OPTIONS: Array<{ id: ReaderLineHeight; label: string }> = [
  { id: "compact", label: "Compact" },
  { id: "comfortable", label: "Standard" },
  { id: "airy", label: "Airy" },
];

const WIDTH_OPTIONS: Array<{ id: ReaderWidth; label: string }> = [
  { id: "narrow", label: "Narrow" },
  { id: "book", label: "Book" },
  { id: "wide", label: "Wide" },
];

export default function ReaderShell({
  novelSlug,
  novelTitle,
  author,
  currentChapterNumber,
  chapters,
  prevChapter,
  nextChapter,
  children,
}: ReaderShellProps) {
  const router = useRouter();
  const {
    theme,
    fontFamily,
    fontSize,
    lineHeight,
    readingWidth,
    setTheme,
    setFontFamily,
    setFontSize,
    setLineHeight,
    setReadingWidth,
    isMounted,
  } = useReader();

  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const appearanceRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const hiddenRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const overlayOpenRef = useRef(false);

  useEffect(() => {
    overlayOpenRef.current = isAppearanceOpen || isDrawerOpen;
    if (overlayOpenRef.current && headerRef.current) {
      hiddenRef.current = false;
      headerRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  }, [isAppearanceOpen, isDrawerOpen]);

  // 60fps GPU-composited scroll progress & auto-hide header via rAF + DOM refs
  useEffect(() => {
    const updateOnScroll = () => {
      rafRef.current = null;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (headerRef.current) {
        const delta = scrollY - lastScrollYRef.current;
        const nearTop = scrollY < 72;
        const nearBottom = maxScroll - scrollY < 120;

        if (overlayOpenRef.current || nearTop || nearBottom || delta < -6) {
          if (hiddenRef.current) {
            hiddenRef.current = false;
            headerRef.current.style.transform = "translate3d(0, 0, 0)";
          }
        } else if (delta > 8 && scrollY > 96) {
          if (!hiddenRef.current) {
            hiddenRef.current = true;
            headerRef.current.style.transform = "translate3d(0, -100%, 0)";
          }
        }
      }

      lastScrollYRef.current = scrollY;
    };

    const onScroll = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Close Appearance popover on outside click
  useEffect(() => {
    if (!isAppearanceOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (appearanceRef.current && !appearanceRef.current.contains(e.target as Node)) {
        setIsAppearanceOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [isAppearanceOpen]);

  // Body scroll lock when Chapters Drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isDrawerOpen]);

  // Keyboard shortcuts: Escape closes overlays, ArrowLeft/Right navigates chapters
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isDrawerOpen) setIsDrawerOpen(false);
        if (isAppearanceOpen) setIsAppearanceOpen(false);
        return;
      }

      if (isDrawerOpen || isAppearanceOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowLeft" && prevChapter) {
        router.push(`/novels/${novelSlug}/${prevChapter.number}`);
      } else if (e.key === "ArrowRight" && nextChapter) {
        router.push(`/novels/${novelSlug}/${nextChapter.number}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isDrawerOpen,
    isAppearanceOpen,
    prevChapter,
    nextChapter,
    novelSlug,
    router,
  ]);

  const activeTheme: ReaderTheme = isMounted ? theme : "paper";
  const activeWidthClass =
    !isMounted || readingWidth === "book"
      ? "max-w-[68ch]"
      : readingWidth === "narrow"
      ? "max-w-[58ch]"
      : "max-w-[76ch]";

  const currentChapterMeta = chapters.find((c) => c.number === currentChapterNumber);

  return (
    <div
      data-reader-theme={activeTheme}
      className="min-h-screen overflow-x-clip bg-[var(--reader-bg)] text-[var(--reader-ink)] transition-colors duration-200"
    >
      {/* Auto-hiding Top Reading Bar */}
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 h-14 border-b border-[var(--reader-border)] bg-[var(--reader-bg)]/95 backdrop-blur-md transition-transform duration-200 ease-out will-change-transform"
      >
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Back to Novel + Chapter Context */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/novels/${novelSlug}`}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] hover:bg-[var(--reader-surface)] transition-colors shrink-0"
              aria-label={`Back to ${novelTitle}`}
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="min-w-0 flex items-baseline gap-2">
              <Link
                href={`/novels/${novelSlug}`}
                className="hidden md:inline font-serif text-sm text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] transition-colors truncate max-w-[14rem]"
              >
                {novelTitle}
              </Link>
              <span className="hidden md:inline text-[var(--reader-border)]">/</span>
              <span className="text-xs sm:text-sm font-medium text-[var(--reader-ink)] truncate">
                Ch. {currentChapterNumber}
                {currentChapterMeta?.title ? `: ${currentChapterMeta.title}` : ""}
              </span>
            </div>
          </div>

          {/* Right: Quick Nav + Chapters + Appearance */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex items-center gap-0.5 mr-1">
              {prevChapter ? (
                <Link
                  href={`/novels/${novelSlug}/${prevChapter.number}`}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] hover:bg-[var(--reader-surface)] transition-colors"
                  title={`Previous: Chapter ${prevChapter.number}`}
                  aria-label="Previous chapter"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              ) : (
                <span className="inline-flex items-center justify-center w-8 h-8 text-[var(--reader-border)]">
                  <ChevronLeft className="w-4 h-4" />
                </span>
              )}
              {nextChapter ? (
                <Link
                  href={`/novels/${novelSlug}/${nextChapter.number}`}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] hover:bg-[var(--reader-surface)] transition-colors"
                  title={`Next: Chapter ${nextChapter.number}`}
                  aria-label="Next chapter"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ) : (
                <span className="inline-flex items-center justify-center w-8 h-8 text-[var(--reader-border)]">
                  <ChevronRight className="w-4 h-4" />
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAppearanceOpen(false);
                setIsDrawerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--reader-border)] bg-[var(--reader-surface)] text-xs font-medium text-[var(--reader-ink)] hover:border-[var(--reader-ink-muted)] transition-colors cursor-pointer"
              aria-label="Open chapters list"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chapters</span>
              {chapters.length > 0 && (
                <span className="text-[11px] text-[var(--reader-ink-muted)] tabular-nums">
                  {chapters.length}
                </span>
              )}
            </button>

            {/* Appearance Popover Anchor */}
            <div ref={appearanceRef} className="relative">
              <button
                type="button"
                onClick={() => setIsAppearanceOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer",
                  isAppearanceOpen
                    ? "border-[var(--reader-accent)] bg-[var(--reader-accent)] text-[var(--reader-accent-ink)]"
                    : "border-[var(--reader-border)] bg-[var(--reader-surface)] text-[var(--reader-ink)] hover:border-[var(--reader-ink-muted)]"
                )}
                aria-expanded={isAppearanceOpen}
                aria-label="Reading appearance settings"
              >
                <Type className="w-3.5 h-3.5" />
                <span>Aa</span>
              </button>

              {isAppearanceOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--reader-border)] bg-[var(--reader-bg)] p-4 shadow-xl z-50 space-y-4 text-xs">
                  {/* Surface Theme */}
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--reader-ink-muted)] mb-2">
                      Paper Theme
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {THEME_OPTIONS.map((opt) => {
                        const active = theme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setTheme(opt.id)}
                            style={{
                              backgroundColor: opt.bg,
                              color: opt.ink,
                              borderColor: active ? "var(--reader-accent)" : opt.border,
                            }}
                            className={cn(
                              "h-9 rounded-lg border flex items-center justify-center gap-1.5 text-[11px] font-medium transition-transform cursor-pointer",
                              active && "ring-1 ring-[var(--reader-accent)]"
                            )}
                          >
                            {active && <Check className="w-3 h-3" />}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Typeface */}
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--reader-ink-muted)] mb-1.5">
                      Typeface
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: "serif", label: "Newsreader" },
                          { id: "sans", label: "Inter Sans" },
                        ] as Array<{ id: ReaderFontFamily; label: string }>
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFontFamily(f.id)}
                          className={cn(
                            "py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer",
                            fontFamily === f.id
                              ? "border-[var(--reader-accent)] bg-[var(--reader-accent)] text-[var(--reader-accent-ink)]"
                              : "border-[var(--reader-border)] bg-[var(--reader-surface)] text-[var(--reader-ink)]"
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Text Size */}
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--reader-ink-muted)] mb-1.5">
                      Text Size
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SIZE_OPTIONS.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setFontSize(sz.id)}
                          className={cn(
                            "py-1.5 rounded-lg border text-[11px] font-medium tabular-nums transition-colors cursor-pointer",
                            fontSize === sz.id
                              ? "border-[var(--reader-accent)] bg-[var(--reader-accent)] text-[var(--reader-accent-ink)]"
                              : "border-[var(--reader-border)] bg-[var(--reader-surface)] text-[var(--reader-ink)]"
                          )}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Line Spacing */}
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--reader-ink-muted)] mb-1.5">
                      Line Spacing
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {SPACING_OPTIONS.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setLineHeight(sp.id)}
                          className={cn(
                            "py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer",
                            lineHeight === sp.id
                              ? "border-[var(--reader-accent)] bg-[var(--reader-accent)] text-[var(--reader-accent-ink)]"
                              : "border-[var(--reader-border)] bg-[var(--reader-surface)] text-[var(--reader-ink)]"
                          )}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Page Width */}
                  <div>
                    <span className="block text-[11px] font-medium text-[var(--reader-ink-muted)] mb-1.5">
                      Page Width
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {WIDTH_OPTIONS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setReadingWidth(w.id)}
                          className={cn(
                            "py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer",
                            readingWidth === w.id
                              ? "border-[var(--reader-accent)] bg-[var(--reader-accent)] text-[var(--reader-accent-ink)]"
                              : "border-[var(--reader-border)] bg-[var(--reader-surface)] text-[var(--reader-ink)]"
                          )}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* GPU-composited reading progress hairline */}
        <div
          ref={progressRef}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--reader-accent)] origin-left will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </header>

      {/* Main Reading Canvas */}
      <main className="pt-20 pb-20 sm:pt-24 sm:pb-24 px-5 sm:px-8">
        <div className={cn("mx-auto transition-[max-width] duration-200", activeWidthClass)}>
          {children}

          {/* End-of-Chapter Navigation */}
          <footer className="mt-16 pt-8 border-t border-[var(--reader-border)] space-y-6">
            <nav
              aria-label="Chapter navigation"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {prevChapter ? (
                <Link
                  href={`/novels/${novelSlug}/${prevChapter.number}`}
                  className="group p-4 rounded-xl border border-[var(--reader-border)] bg-[var(--reader-surface)]/60 hover:border-[var(--reader-ink-muted)] transition-colors flex items-center gap-3"
                >
                  <ChevronLeft className="w-4 h-4 text-[var(--reader-ink-muted)] group-hover:text-[var(--reader-ink)] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[var(--reader-ink-muted)]">
                      Previous · Chapter {prevChapter.number}
                    </span>
                    <span className="block font-serif text-base text-[var(--reader-ink)] truncate mt-0.5">
                      {prevChapter.title}
                    </span>
                  </div>
                </Link>
              ) : (
                <Link
                  href={`/novels/${novelSlug}`}
                  className="group p-4 rounded-xl border border-[var(--reader-border)] bg-[var(--reader-surface)]/60 hover:border-[var(--reader-ink-muted)] transition-colors flex items-center gap-3"
                >
                  <ArrowLeft className="w-4 h-4 text-[var(--reader-ink-muted)] group-hover:text-[var(--reader-ink)] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[var(--reader-ink-muted)]">
                      Start of novel
                    </span>
                    <span className="block font-serif text-base text-[var(--reader-ink)] truncate mt-0.5">
                      Back to {novelTitle}
                    </span>
                  </div>
                </Link>
              )}

              {nextChapter ? (
                <Link
                  href={`/novels/${novelSlug}/${nextChapter.number}`}
                  className="group p-4 rounded-xl border border-[var(--reader-border)] bg-[var(--reader-surface)]/60 hover:border-[var(--reader-ink-muted)] transition-colors flex items-center justify-between gap-3 sm:text-right"
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] text-[var(--reader-ink-muted)]">
                      Next · Chapter {nextChapter.number}
                    </span>
                    <span className="block font-serif text-base text-[var(--reader-ink)] truncate mt-0.5">
                      {nextChapter.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--reader-ink-muted)] group-hover:text-[var(--reader-ink)] shrink-0" />
                </Link>
              ) : (
                <Link
                  href={`/novels/${novelSlug}`}
                  className="group p-4 rounded-xl border border-[var(--reader-border)] bg-[var(--reader-surface)]/60 hover:border-[var(--reader-ink-muted)] transition-colors flex items-center justify-between gap-3 sm:text-right"
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] text-[var(--reader-ink-muted)]">
                      End of available chapters
                    </span>
                    <span className="block font-serif text-base text-[var(--reader-ink)] truncate mt-0.5">
                      Return to {novelTitle}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--reader-ink-muted)] group-hover:text-[var(--reader-ink)] shrink-0" />
                </Link>
              )}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--reader-ink-muted)]">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[var(--reader-ink)] transition-colors cursor-pointer"
              >
                <List className="w-3.5 h-3.5" />
                <span>Browse all {chapters.length} chapters</span>
              </button>
              <Link
                href={`/novels/${novelSlug}`}
                className="hover:text-[var(--reader-ink)] transition-colors"
              >
                Novel details &rarr;
              </Link>
            </div>
          </footer>
        </div>
      </main>

      {/* Slide-Over Chapters Drawer (outside transformed header) */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Chapters"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setIsDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-sm h-full bg-[var(--reader-bg)] border-l border-[var(--reader-border)] flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-[var(--reader-border)] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-serif text-lg text-[var(--reader-ink)] truncate">
                  {novelTitle}
                </h2>
                <p className="text-xs text-[var(--reader-ink-muted)] mt-0.5">
                  by {author} · {chapters.length} chapters
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] hover:bg-[var(--reader-surface)] cursor-pointer shrink-0"
                aria-label="Close chapters drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {chapters.map((ch) => {
                const isCurrent = ch.number === currentChapterNumber;
                return (
                  <Link
                    key={ch.id}
                    href={`/novels/${novelSlug}/${ch.number}`}
                    onClick={() => setIsDrawerOpen(false)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                      isCurrent
                        ? "bg-[var(--reader-surface)] text-[var(--reader-ink)] font-medium border border-[var(--reader-border)]"
                        : "text-[var(--reader-ink-muted)] hover:text-[var(--reader-ink)] hover:bg-[var(--reader-surface)]/60"
                    )}
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="text-xs font-mono tabular-nums opacity-60 shrink-0">
                        {String(ch.number).padStart(2, "0")}
                      </span>
                      <span className="font-serif truncate">{ch.title}</span>
                    </div>
                    {ch.wordCount > 0 && (
                      <span className="text-[11px] tabular-nums opacity-60 shrink-0">
                        {ch.wordCount.toLocaleString()}w
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
