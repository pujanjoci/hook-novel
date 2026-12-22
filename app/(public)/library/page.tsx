"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Clock, Users, X } from "lucide-react";
import Button from "@/components/ui/Button";
import NovelCover from "@/components/novel/NovelCover";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface BookmarkItem {
  novelId: string;
  novelSlug: string;
  novelTitle: string;
  coverUrl?: string;
  authorName: string;
}

interface HistoryItem {
  novelSlug: string;
  novelTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  readAt: string;
}

export default function LibraryPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [follows, setFollows] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"bookmarks" | "history" | "follows">("bookmarks");

  useEffect(() => {
    try {
      const bookmarksStr = localStorage.getItem("hook-novel-bookmarks") || "[]";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBookmarks(JSON.parse(bookmarksStr));

      const historyStr = localStorage.getItem("hook-novel-history") || "[]";
      setHistory(JSON.parse(historyStr));

      const followsStr = localStorage.getItem("hook-novel-follows") || "[]";
      setFollows(JSON.parse(followsStr));
    } catch (e) {
      console.error("Failed to load local storage lists", e);
    }
  }, []);

  const removeBookmark = (slug: string) => {
    const updated = bookmarks.filter((b) => b.novelSlug !== slug);
    setBookmarks(updated);
    localStorage.setItem("hook-novel-bookmarks", JSON.stringify(updated));
  };

  const removeFollow = (name: string) => {
    const updated = follows.filter((f) => f !== name);
    setFollows(updated);
    localStorage.setItem("hook-novel-follows", JSON.stringify(updated));
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container-site max-w-4xl">
        <header className="mb-8 space-y-2">
          <h1 className="font-serif text-3xl md:text-4xl font-medium tracking-tight text-text">
            My Library
          </h1>
          <p className="text-text-secondary text-sm md:text-base">
            Resume recent chapters, manage bookmarked novels, and track followed authors.
          </p>
        </header>

        {/* Tab Controls */}
        <div className="inline-flex p-1 rounded-xl bg-surface border border-border mb-8 gap-1">
          {(
            [
              { id: "bookmarks", label: "Bookmarks", count: bookmarks.length, icon: Bookmark },
              { id: "history", label: "History", count: history.length, icon: Clock },
              { id: "follows", label: "Following", count: follows.length, icon: Users },
            ] as const
          ).map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                activeTab === id
                  ? "bg-elevated text-text"
                  : "text-text-secondary hover:text-text"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              <span className="text-[11px] text-text-muted tabular-nums">
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Bookmarks Tab */}
        {activeTab === "bookmarks" && (
          <div>
            {bookmarks.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {bookmarks.map((bookmark) => (
                  <div
                    key={bookmark.novelSlug}
                    className="flex gap-4 p-4 bg-surface border border-border rounded-xl relative group hover:border-border-strong transition-colors"
                  >
                    <div className="relative w-16 h-22 shrink-0 overflow-hidden bg-elevated rounded-lg border border-border">
                      <NovelCover
                        coverUrl={bookmark.coverUrl}
                        title={bookmark.novelTitle}
                        author={bookmark.authorName}
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="pr-6">
                        <h3 className="font-serif text-base font-medium truncate text-text">
                          <Link
                            href={`/novels/${bookmark.novelSlug}`}
                            className="hover:text-accent transition-colors"
                          >
                            {bookmark.novelTitle}
                          </Link>
                        </h3>
                        <p className="text-xs text-text-muted mt-0.5 truncate">
                          by {bookmark.authorName}
                        </p>
                      </div>
                      <Link href={`/novels/${bookmark.novelSlug}`}>
                        <Button size="sm" variant="secondary" className="mt-2">
                          Read Novel
                        </Button>
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBookmark(bookmark.novelSlug)}
                      className="absolute top-3 right-3 p-1 rounded-md text-text-muted hover:text-text hover:bg-elevated transition-colors cursor-pointer"
                      aria-label="Remove bookmark"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-6 bg-surface border border-border rounded-xl space-y-3">
                <p className="text-text-secondary text-sm">
                  No bookmarked novels yet.
                </p>
                <Link href="/novels" className="inline-block">
                  <Button variant="secondary" size="sm">
                    Browse Novels
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div>
            {history.length > 0 ? (
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden bg-surface">
                {history.map((entry) => (
                  <div
                    key={entry.novelSlug}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-elevated/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-medium text-text truncate">
                        <Link
                          href={`/novels/${entry.novelSlug}`}
                          className="hover:text-accent transition-colors"
                        >
                          {entry.novelTitle}
                        </Link>
                      </h3>
                      <p className="text-xs text-text-secondary mt-1 truncate">
                        Last read:{" "}
                        <Link
                          href={`/novels/${entry.novelSlug}/${entry.chapterNumber}`}
                          className="text-accent hover:underline"
                        >
                          Ch. {entry.chapterNumber} — {entry.chapterTitle}
                        </Link>
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1.5">
                      <span className="text-[11px] text-text-muted block tabular-nums">
                        {formatDate(entry.readAt)}
                      </span>
                      <Link href={`/novels/${entry.novelSlug}/${entry.chapterNumber}`}>
                        <Button size="sm">Resume</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-6 bg-surface border border-border rounded-xl space-y-3">
                <p className="text-text-secondary text-sm">
                  No reading history recorded yet.
                </p>
                <Link href="/novels" className="inline-block">
                  <Button variant="secondary" size="sm">
                    Start Reading
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Follows Tab */}
        {activeTab === "follows" && (
          <div>
            {follows.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {follows.map((name) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-3 p-4 bg-surface border border-border rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-accent-soft text-accent flex items-center justify-center text-sm font-serif font-medium shrink-0">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-serif text-base font-medium text-text truncate">
                        {name}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => removeFollow(name)}
                    >
                      Unfollow
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-6 bg-surface border border-border rounded-xl">
                <p className="text-text-secondary text-sm">
                  No followed authors yet.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
