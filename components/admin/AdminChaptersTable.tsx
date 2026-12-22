"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { ChapterListItem, ChapterStatus } from "@/lib/types";
import ToggleChapterStatusButton from "@/components/admin/ToggleChapterStatusButton";
import DeleteChapterButton from "@/components/admin/DeleteChapterButton";
import { cn, formatDate } from "@/lib/utils";

interface AdminChaptersTableProps {
  chapters: ChapterListItem[];
  novelSlug?: string;
  hasSelectedNovel: boolean;
}

export default function AdminChaptersTable({
  chapters,
  novelSlug,
  hasSelectedNovel,
}: AdminChaptersTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ChapterStatus>("all");

  const counts = useMemo(() => {
    const published = chapters.filter((c) => c.status === "published").length;
    const draft = chapters.filter((c) => c.status === "draft").length;
    const archived = chapters.filter((c) => c.status === "archived").length;
    return {
      all: chapters.length,
      published,
      draft,
      archived,
    };
  }, [chapters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...chapters]
      .sort((a, b) => b.number - a.number)
      .filter((ch) => {
        if (statusFilter !== "all" && ch.status !== statusFilter) return false;
        if (!q) return true;
        return (
          ch.title.toLowerCase().includes(q) ||
          String(ch.number).includes(q) ||
          `chapter ${ch.number}`.includes(q)
        );
      });
  }, [chapters, query, statusFilter]);

  return (
    <div className="space-y-4">
      {hasSelectedNovel && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by chapter title or number..."
              aria-label="Filter chapters"
              className="w-full pl-9 pr-3 py-2 text-xs bg-surface border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="inline-flex flex-wrap p-1 rounded-lg bg-surface border border-border gap-1 self-start">
            {(
              [
                { id: "all", label: "All", count: counts.all },
                { id: "published", label: "Published", count: counts.published },
                { id: "draft", label: "Draft", count: counts.draft },
                { id: "archived", label: "Archived", count: counts.archived },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer tabular-nums",
                  statusFilter === tab.id
                    ? "bg-elevated text-text"
                    : "text-text-muted hover:text-text"
                )}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-elevated/60 text-xs font-medium text-text-muted border-b border-border">
                <th className="px-5 py-3.5 w-16 text-center">#</th>
                <th className="px-5 py-3.5">Chapter Title</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Words</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length > 0 ? (
                filtered.map((chapter) => (
                  <tr key={chapter.id} className="hover:bg-elevated/35 transition-colors">
                    <td className="px-5 py-4 text-xs font-mono tabular-nums text-text-muted text-center">
                      {String(chapter.number).padStart(2, "0")}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-serif text-base font-medium text-text">
                        {chapter.title}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <ToggleChapterStatusButton
                        chapterId={chapter.id}
                        status={chapter.status}
                      />
                    </td>
                    <td className="px-5 py-4 text-xs text-right font-mono tabular-nums text-text-muted">
                      {(chapter.wordCount || 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-xs text-text-muted tabular-nums">
                      {formatDate(chapter.publishedAt || chapter.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-xs">
                        <Link
                          href={`/admin/chapters/${chapter.id}/edit`}
                          className="text-text-secondary hover:text-text transition-colors"
                        >
                          Edit
                        </Link>
                        {novelSlug && (
                          <Link
                            href={`/novels/${novelSlug}/${chapter.number}`}
                            target="_blank"
                            className="text-accent hover:underline font-medium"
                          >
                            Read
                          </Link>
                        )}
                        <DeleteChapterButton id={chapter.id} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted text-sm">
                    {!hasSelectedNovel
                      ? "Please select a novel first."
                      : chapters.length === 0
                      ? "No chapters found for this novel."
                      : "No chapters match your current filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
