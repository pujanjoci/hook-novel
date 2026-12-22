"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import NovelCard from "@/components/novel/NovelCard";
import { cn } from "@/lib/utils";
import type { Novel } from "@/lib/types";

interface NovelSearchLibraryProps {
  initialNovels: Novel[];
  allGenres: string[];
}

export default function NovelSearchLibrary({
  initialNovels,
  allGenres,
}: NovelSearchLibraryProps) {
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>([]);

  useEffect(() => {
    try {
      const bookmarksStr = localStorage.getItem("hook-novel-bookmarks") || "[]";
      const bookmarks = JSON.parse(bookmarksStr);
      if (Array.isArray(bookmarks)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setBookmarkedIds(bookmarks.map((b: { novelId: string }) => b.novelId));
      }

      const followsStr = localStorage.getItem("hook-novel-follows") || "[]";
      const follows = JSON.parse(followsStr);
      if (Array.isArray(follows)) {
        setFollowedAuthors(follows);
      }
    } catch (e) {
      console.error("Failed to read library filters from localStorage", e);
    }
  }, []);

  const filtered = useMemo(() => {
    let list = initialNovels;
    if (filter === "bookmarks") {
      list = list.filter((n) => bookmarkedIds.includes(n.id));
    } else if (filter === "following") {
      list = list.filter((n) => followedAuthors.includes(n.author));
    } else if (filter !== "all" && allGenres.includes(filter)) {
      list = list.filter((n) => n.genres && n.genres.includes(filter));
    }

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q) ||
        (n.synopsis && n.synopsis.toLowerCase().includes(q))
    );
  }, [initialNovels, filter, query, bookmarkedIds, followedAuthors, allGenres]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, or synopsis..."
            aria-label="Search novels"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-surface border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {(
            [
              { id: "all", label: "All Novels" },
              { id: "bookmarks", label: "Bookmarks" },
              { id: "following", label: "Following" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex items-center text-xs font-medium px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors",
                filter === tab.id
                  ? "bg-accent text-accent-ink"
                  : "bg-surface text-text-secondary hover:text-text border border-border hover:border-border-strong"
              )}
            >
              {tab.label}
            </button>
          ))}

          {allGenres.length > 0 && (
            <div className="w-px h-5 bg-border mx-1 hidden sm:block" />
          )}

          {allGenres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setFilter(genre)}
              className={cn(
                "inline-flex items-center text-xs font-medium px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors",
                filter === genre
                  ? "bg-accent text-accent-ink"
                  : "bg-surface text-text-secondary hover:text-text border border-border hover:border-border-strong"
              )}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-10">
          {filtered.map((novel) => (
            <NovelCard key={novel.id} novel={novel} />
          ))}
        </div>
      ) : (
        <div className="py-16 px-6 text-center bg-surface border border-border rounded-xl space-y-3">
          <p className="text-text-secondary text-sm">
            {filter === "bookmarks"
              ? "You have no bookmarked novels matching this view."
              : filter === "following"
              ? "You aren't following any authors with published novels."
              : "No novels match your current search or filter."}
          </p>
          {(filter !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="text-accent text-xs font-medium hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
