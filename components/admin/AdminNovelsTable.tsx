"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Novel } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import ToggleNovelPublishButton from "@/components/admin/ToggleNovelPublishButton";
import { cn, formatDate, formatWordCount } from "@/lib/utils";

interface AdminNovelsTableProps {
  novels: Novel[];
}

export default function AdminNovelsTable({ novels }: AdminNovelsTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const counts = useMemo(() => {
    const published = novels.filter((n) => n.isPublished).length;
    return {
      all: novels.length,
      published,
      draft: novels.length - published,
    };
  }, [novels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return novels.filter((novel) => {
      if (statusFilter === "published" && !novel.isPublished) return false;
      if (statusFilter === "draft" && novel.isPublished) return false;
      if (!q) return true;
      return (
        novel.title.toLowerCase().includes(q) ||
        novel.author.toLowerCase().includes(q) ||
        novel.genres.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [novels, query, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, author, or genre..."
            aria-label="Filter novels"
            className="w-full pl-9 pr-3 py-2 text-xs bg-surface border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
          />
        </div>

        <div className="inline-flex p-1 rounded-lg bg-surface border border-border gap-1 self-start">
          {(
            [
              { id: "all", label: "All", count: counts.all },
              { id: "published", label: "Published", count: counts.published },
              { id: "draft", label: "Draft", count: counts.draft },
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

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-elevated/60 text-xs font-medium text-text-muted border-b border-border">
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Author</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-center">Chapters</th>
                <th className="px-5 py-3.5 text-right">Words</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length > 0 ? (
                filtered.map((novel) => (
                  <tr key={novel.id} className="hover:bg-elevated/35 transition-colors">
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <span className="font-serif text-base font-medium text-text block">
                          {novel.title}
                        </span>
                        {novel.genres.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {novel.genres.slice(0, 3).map((g) => (
                              <Badge key={g} className="text-[10px] px-1.5 py-0">
                                {g}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {novel.author}
                    </td>
                    <td className="px-5 py-4">
                      <ToggleNovelPublishButton
                        novelId={novel.id}
                        isPublished={novel.isPublished}
                        genres={novel.genres}
                      />
                    </td>
                    <td className="px-5 py-4 text-sm text-center font-mono tabular-nums text-text-secondary">
                      {novel.chapterCount}
                    </td>
                    <td className="px-5 py-4 text-xs text-right font-mono tabular-nums text-text-muted">
                      {formatWordCount(novel.wordCount)}
                    </td>
                    <td className="px-5 py-4 text-xs text-text-muted tabular-nums">
                      {formatDate(novel.updatedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-xs">
                        <Link
                          href={`/admin/chapters?novelId=${novel.id}`}
                          className="text-accent hover:underline font-medium"
                        >
                          Chapters
                        </Link>
                        <Link
                          href={`/admin/novels/${novel.id}/edit`}
                          className="text-text-secondary hover:text-text transition-colors"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/novels/${novel.slug}`}
                          target="_blank"
                          className="text-text-secondary hover:text-text transition-colors"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-text-muted text-sm">
                    {novels.length === 0
                      ? 'No novels found. Click "New Novel" to get started.'
                      : "No novels match your current filter."}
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
